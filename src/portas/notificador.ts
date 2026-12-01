import type { Lead } from '../dominio/lead';

export interface Notificador {
  avisarNovoLead(lead: Lead): Promise<void>;
}
