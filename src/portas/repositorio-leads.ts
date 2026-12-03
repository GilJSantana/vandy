import type { Consentimento, Lead } from '../dominio/lead';

export interface RepositorioLeads {
  /** Grava lead e consentimento juntos: os dois ou nenhum. */
  salvar(lead: Lead, consentimento: Consentimento): Promise<void>;
  marcarNotificado(leadId: string, em: Date): Promise<void>;
  /** Soma um envio na janela da chave e devolve o total da janela. */
  contarEnvio(chave: string, janela: Date): Promise<number>;
  /** Apaga leads não convertidos criados antes da data (e seus consentimentos). */
  apagarLeadsAntesDe(data: Date): Promise<number>;
  /** Apaga janelas de limite de envio anteriores à data. */
  apagarLimitesAntesDe(data: Date): Promise<number>;
}
