import { inicioRetencao } from '../dominio/lead';
import type { RepositorioLeads } from '../portas/repositorio-leads';

/** Rotina diária: retenção de 12 meses (ADR 0009) e limpeza das janelas de limite de envio. */
export async function apagarLeadsVencidos(
  repositorio: Pick<RepositorioLeads, 'apagarLeadsAntesDe' | 'apagarLimitesAntesDe'>,
  agora = new Date(),
): Promise<{ leads: number; limites: number }> {
  const leads = await repositorio.apagarLeadsAntesDe(inicioRetencao(agora));
  // A janela é de uma hora; um dia de folga basta.
  const limites = await repositorio.apagarLimitesAntesDe(new Date(agora.getTime() - 86_400_000));
  return { leads, limites };
}
