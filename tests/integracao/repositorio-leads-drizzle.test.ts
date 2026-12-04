import { eq, inArray } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { criarBanco, migrar, type Banco } from '../../src/adaptadores/drizzle/conexao';
import { RepositorioLeadsDrizzle } from '../../src/adaptadores/drizzle/repositorio-leads-drizzle';
import { consentimentos, leads, limiteEnvios } from '../../src/adaptadores/drizzle/schema';
import { criarLead, type Lead } from '../../src/dominio/lead';
import { variavel } from './ambiente';

let banco: Banco;
let repo: RepositorioLeadsDrizzle;
const ids: string[] = [];
const chave = crypto.randomUUID().replaceAll('-', '').padEnd(64, '0');

function novoLead(criadoEm = new Date(), extra: Partial<Lead> = {}): Lead {
  const id = crypto.randomUUID();
  ids.push(id);
  return {
    ...criarLead(
      {
        tipo: 'revenda',
        nome: 'Teste Integração',
        empresa: 'Empresa Teste',
        tipoNegocio: 'loja',
        cidade: 'Cidade Teste',
        whatsapp: '+5500000000000',
        origem: '/',
      },
      id,
      criadoEm,
    ),
    ...extra,
  };
}
const aceite = (lead: Lead) => ({
  leadId: lead.id,
  versaoPolitica: 'teste',
  aceitoEm: lead.criadoEm,
  ipHash: 'f'.repeat(64),
});

beforeAll(async () => {
  const url = variavel('DATABASE_URL');
  // Duas migrações ao mesmo tempo: o GET_LOCK serializa e a segunda não faz nada.
  await Promise.all([migrar(url), migrar(url)]);
  banco = criarBanco(url);
  repo = new RepositorioLeadsDrizzle(banco);
});

afterAll(async () => {
  if (!banco) return;
  if (ids.length) await banco.delete(leads).where(inArray(leads.id, ids));
  await banco.delete(limiteEnvios).where(eq(limiteEnvios.chave, chave));
  await banco.$client.end();
});

describe('RepositorioLeadsDrizzle', () => {
  it('grava lead e consentimento e lê as datas em UTC', async () => {
    // Agora, não data fixa: a limpeza diária apagaria o lead depois de 12 meses (ADR 0009).
    const lead = novoLead(new Date(), { email: 'teste@exemplo.com' });
    await repo.salvar(lead, aceite(lead));

    const [gravado] = await banco.select().from(leads).where(eq(leads.id, lead.id));
    expect(gravado).toMatchObject({ ...lead, cnpj: null, mensagem: null, notificadoEm: null });
    const [c] = await banco.select().from(consentimentos).where(eq(consentimentos.leadId, lead.id));
    expect(c).toMatchObject(aceite(lead));
  });

  it('não grava o lead quando o consentimento falha (transação)', async () => {
    const lead = novoLead();
    await expect(
      repo.salvar(lead, { ...aceite(lead), versaoPolitica: 'x'.repeat(41) }),
    ).rejects.toThrow();
    expect(await banco.select().from(leads).where(eq(leads.id, lead.id))).toEqual([]);
  });

  it('marca o lead como notificado', async () => {
    const lead = novoLead();
    await repo.salvar(lead, aceite(lead));
    const em = new Date('2026-12-03T10:16:00.000Z');
    await repo.marcarNotificado(lead.id, em);
    const [gravado] = await banco.select().from(leads).where(eq(leads.id, lead.id));
    expect(gravado?.notificadoEm).toEqual(em);
  });

  it('conta envios por chave e janela', async () => {
    // Relativo ao relógio: a limpeza do iniciar.mjs apaga janelas com mais de 24 h. A janela
    // é a hora cheia anterior, não a atual, porque o corte abaixo apaga janelas de todas as
    // chaves: assim não toca no limite real da hora corrente, mesmo que alguém rode os
    // arquivos em paralelo (o test:integracao roda em sequência).
    const UMA_HORA = 3_600_000;
    const horaAtual = Math.floor(Date.now() / UMA_HORA) * UMA_HORA;
    const janela = new Date(horaAtual - UMA_HORA);
    const seguinte = new Date(horaAtual);
    expect(await repo.contarEnvio(chave, janela)).toBe(1);
    expect(await repo.contarEnvio(chave, janela)).toBe(2);
    expect(await repo.contarEnvio(chave, seguinte)).toBe(1);
    expect(
      await repo.apagarLimitesAntesDe(new Date(janela.getTime() + UMA_HORA / 2)),
    ).toBeGreaterThanOrEqual(1);
    expect(await repo.contarEnvio(chave, janela)).toBe(1);
    // A janela seguinte, depois do corte, continua lá.
    expect(await repo.contarEnvio(chave, seguinte)).toBe(2);
  });

  it('apaga só leads não convertidos antes da data, com o consentimento', async () => {
    const antigo = novoLead(new Date('2000-01-01T00:00:00Z'));
    const cliente = novoLead(new Date('2000-01-01T00:00:00Z'), { status: 'virou cliente' });
    for (const l of [antigo, cliente]) await repo.salvar(l, aceite(l));

    expect(await repo.apagarLeadsAntesDe(new Date('2000-01-02T00:00:00Z'))).toBe(1);
    const restantes = await banco
      .select({ id: leads.id })
      .from(leads)
      .where(inArray(leads.id, [antigo.id, cliente.id]));
    expect(restantes).toEqual([{ id: cliente.id }]);
    expect(
      await banco.select().from(consentimentos).where(eq(consentimentos.leadId, antigo.id)),
    ).toEqual([]);
  });
});
