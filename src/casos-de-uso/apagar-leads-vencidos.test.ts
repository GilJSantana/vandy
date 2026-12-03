import { expect, it } from 'vitest';
import { RepositorioLeadsEmMemoria } from '../adaptadores/em-memoria/repositorio-leads-em-memoria';
import { criarLead, type NovoLead, type StatusLead } from '../dominio/lead';
import { apagarLeadsVencidos } from './apagar-leads-vencidos';

const dados: NovoLead = {
  tipo: 'revenda',
  nome: 'Teste',
  empresa: 'Teste',
  tipoNegocio: 'loja',
  cidade: 'Teste',
  whatsapp: '+5500000000000',
  origem: '/',
};
const agora = new Date('2026-12-03T10:00:00Z');

async function gravar(
  repo: RepositorioLeadsEmMemoria,
  id: string,
  criadoEm: string,
  status: StatusLead = 'novo',
) {
  const lead = { ...criarLead(dados, id, new Date(criadoEm)), status };
  await repo.salvar(lead, {
    leadId: id,
    versaoPolitica: 'v1',
    aceitoEm: lead.criadoEm,
    ipHash: 'h',
  });
}

it('apaga leads não convertidos com mais de 12 meses, com o consentimento, e limites antigos', async () => {
  const repo = new RepositorioLeadsEmMemoria();
  await gravar(repo, 'vencido', '2025-12-03T09:59:59Z');
  await gravar(repo, 'cliente', '2025-01-01T00:00:00Z', 'virou cliente');
  await gravar(repo, 'recente', '2025-12-03T10:00:00Z');
  await repo.contarEnvio('ip', new Date('2026-12-01T10:00:00Z'));
  await repo.contarEnvio('ip', new Date('2026-12-03T09:00:00Z'));

  expect(await apagarLeadsVencidos(repo, agora)).toEqual({ leads: 1, limites: 1 });
  expect(repo.leads.map((l) => l.id)).toEqual(['cliente', 'recente']);
  expect(repo.consentimentos.map((c) => c.leadId)).toEqual(['cliente', 'recente']);
});
