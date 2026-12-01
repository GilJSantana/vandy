import { criarLead, type Lead, type NovoLead } from '../dominio/lead';
import type { Notificador } from '../portas/notificador';
import type { RepositorioLeads } from '../portas/repositorio-leads';

export interface PortasRegistrarLead {
  repositorio: RepositorioLeads;
  notificador: Notificador;
}

/** Grava o lead e avisa a equipe. Falha no aviso não desfaz o cadastro. */
export async function registrarLead(dados: NovoLead, portas: PortasRegistrarLead): Promise<Lead> {
  const lead = criarLead(dados, crypto.randomUUID(), new Date());
  await portas.repositorio.salvar(lead);
  try {
    await portas.notificador.avisarNovoLead(lead);
  } catch {
    // Só o ID: dados pessoais nunca vão para o log.
    console.error(`Falha ao avisar novo lead ${lead.id}`);
  }
  return lead;
}
