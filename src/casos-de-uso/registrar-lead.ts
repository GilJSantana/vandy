import { criarLead, type Lead, type NovoLead } from '../dominio/lead';
import type { Notificador } from '../portas/notificador';
import type { RepositorioLeads } from '../portas/repositorio-leads';

export interface PortasRegistrarLead {
  repositorio: Pick<RepositorioLeads, 'salvar' | 'marcarNotificado'>;
  notificador: Notificador;
}

export interface Aceite {
  versaoPolitica: string;
  ipHash: string;
}

/** Grava lead e consentimento e avisa a equipe. Falha no aviso não desfaz o cadastro. */
export async function registrarLead(
  dados: NovoLead,
  aceite: Aceite,
  portas: PortasRegistrarLead,
): Promise<Lead> {
  const agora = new Date();
  const lead = criarLead(dados, crypto.randomUUID(), agora);
  await portas.repositorio.salvar(lead, { leadId: lead.id, aceitoEm: agora, ...aceite });
  try {
    await portas.notificador.avisarNovoLead(lead);
    await portas.repositorio.marcarNotificado(lead.id, new Date());
  } catch {
    // Só o ID: dados pessoais nunca vão para o log. notificado_em vazio marca o lead para conferência.
    console.error(`Falha ao avisar novo lead ${lead.id}`);
  }
  return lead;
}
