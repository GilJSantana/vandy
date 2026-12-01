import type { Lead } from '../dominio/lead';

export interface RepositorioLeads {
  salvar(lead: Lead): Promise<void>;
}
