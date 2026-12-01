import type { Lead } from '../../dominio/lead';
import type { Notificador } from '../../portas/notificador';

export class NotificadorEmMemoria implements Notificador {
  readonly avisados: Lead[] = [];

  avisarNovoLead(lead: Lead): Promise<void> {
    this.avisados.push(lead);
    return Promise.resolve();
  }
}
