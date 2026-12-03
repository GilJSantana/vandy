import { describe, expect, it, vi } from 'vitest';
import { NotificadorEmMemoria } from '../adaptadores/em-memoria/notificador-em-memoria';
import { RepositorioLeadsEmMemoria } from '../adaptadores/em-memoria/repositorio-leads-em-memoria';
import type { NovoLead } from '../dominio/lead';
import { registrarLead } from './registrar-lead';

const dados: NovoLead = {
  tipo: 'revenda',
  nome: 'Maria Teste',
  empresa: 'Loja Teste',
  tipoNegocio: 'loja',
  cidade: 'Cidade Teste',
  whatsapp: '+5500000000000',
  origem: '/',
};
const aceite = { versaoPolitica: '2026-12-01', ipHash: 'a'.repeat(64) };

describe('registrarLead', () => {
  it('grava lead novo com consentimento, avisa a equipe e marca como notificado', async () => {
    const repositorio = new RepositorioLeadsEmMemoria();
    const notificador = new NotificadorEmMemoria();

    const lead = await registrarLead(dados, aceite, { repositorio, notificador });

    expect(lead).toMatchObject({ ...dados, status: 'novo' });
    expect(repositorio.leads).toEqual([lead]);
    expect(repositorio.consentimentos).toEqual([
      { leadId: lead.id, aceitoEm: lead.criadoEm, ...aceite },
    ]);
    expect(notificador.avisados).toEqual([lead]);
    expect(repositorio.notificados.get(lead.id)).toBeInstanceOf(Date);
  });

  it('mantém o lead gravado e não notificado quando o aviso falha, e loga só o ID', async () => {
    const repositorio = new RepositorioLeadsEmMemoria();
    const notificador = { avisarNovoLead: () => Promise.reject(new Error('smtp fora')) };
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});

    const lead = await registrarLead(dados, aceite, { repositorio, notificador });

    expect(repositorio.leads).toEqual([lead]);
    expect(repositorio.notificados.has(lead.id)).toBe(false);
    expect(log).toHaveBeenCalledWith(`Falha ao avisar novo lead ${lead.id}`);
    expect(JSON.stringify(log.mock.calls)).not.toContain(dados.nome);
    log.mockRestore();
  });

  it('não grava nada quando o repositório falha', async () => {
    const notificador = new NotificadorEmMemoria();
    const repositorio = {
      salvar: () => Promise.reject(new Error('banco fora')),
      marcarNotificado: () => Promise.resolve(),
    };

    await expect(registrarLead(dados, aceite, { repositorio, notificador })).rejects.toThrow();
    expect(notificador.avisados).toEqual([]);
  });
});
