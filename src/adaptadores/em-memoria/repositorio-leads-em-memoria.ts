import type { Lead } from '../../dominio/lead';
import type { RepositorioLeads } from '../../portas/repositorio-leads';

export class RepositorioLeadsEmMemoria implements RepositorioLeads {
  readonly leads: Lead[] = [];

  salvar(lead: Lead): Promise<void> {
    this.leads.push(lead);
    return Promise.resolve();
  }
}
