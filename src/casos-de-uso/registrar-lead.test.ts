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

describe('registrarLead', () => {
  it('grava o lead como novo e avisa a equipe', async () => {
    const repositorio = new RepositorioLeadsEmMemoria();
    const notificador = new NotificadorEmMemoria();

    const lead = await registrarLead(dados, { repositorio, notificador });

    expect(lead).toMatchObject({ ...dados, status: 'novo' });
    expect(repositorio.leads).toEqual([lead]);
    expect(notificador.avisados).toEqual([lead]);
  });

  it('mantém o lead gravado quando o aviso falha e loga só o ID', async () => {
    const repositorio = new RepositorioLeadsEmMemoria();
    const notificador = { avisarNovoLead: () => Promise.reject(new Error('smtp fora')) };
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});

    const lead = await registrarLead(dados, { repositorio, notificador });

    expect(repositorio.leads).toEqual([lead]);
    expect(log).toHaveBeenCalledWith(`Falha ao avisar novo lead ${lead.id}`);
    expect(JSON.stringify(log.mock.calls)).not.toContain(dados.nome);
    log.mockRestore();
  });
});
