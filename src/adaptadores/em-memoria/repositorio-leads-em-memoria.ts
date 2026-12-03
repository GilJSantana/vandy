import type { Consentimento, Lead } from '../../dominio/lead';
import type { RepositorioLeads } from '../../portas/repositorio-leads';

export class RepositorioLeadsEmMemoria implements RepositorioLeads {
  leads: Lead[] = [];
  consentimentos: Consentimento[] = [];
  readonly notificados = new Map<string, Date>();
  readonly envios = new Map<string, { janela: Date; contagem: number }>();

  salvar(lead: Lead, consentimento: Consentimento): Promise<void> {
    this.leads.push(lead);
    this.consentimentos.push(consentimento);
    return Promise.resolve();
  }

  marcarNotificado(leadId: string, em: Date): Promise<void> {
    this.notificados.set(leadId, em);
    return Promise.resolve();
  }

  contarEnvio(chave: string, janela: Date): Promise<number> {
    const id = `${chave}|${janela.toISOString()}`;
    const atual = this.envios.get(id) ?? { janela, contagem: 0 };
    atual.contagem++;
    this.envios.set(id, atual);
    return Promise.resolve(atual.contagem);
  }

  apagarLeadsAntesDe(data: Date): Promise<number> {
    const vencidos = new Set(
      this.leads.filter((l) => l.criadoEm < data && l.status !== 'virou cliente').map((l) => l.id),
    );
    this.leads = this.leads.filter((l) => !vencidos.has(l.id));
    this.consentimentos = this.consentimentos.filter((c) => !vencidos.has(c.leadId));
    return Promise.resolve(vencidos.size);
  }

  apagarLimitesAntesDe(data: Date): Promise<number> {
    let apagados = 0;
    for (const [id, envio] of this.envios) {
      if (envio.janela < data) {
        this.envios.delete(id);
        apagados++;
      }
    }
    return Promise.resolve(apagados);
  }
}
