import type { Uf } from './estados';

export type TipoLead = 'revenda' | 'industria';
export type TipoNegocio = 'loja' | 'escola' | 'academia' | 'clube' | 'industria' | 'outro';
export type StatusLead = 'novo' | 'em contato' | 'virou cliente' | 'descartado';

export interface NovoLead {
  tipo: TipoLead;
  nome: string;
  empresa: string;
  tipoNegocio: TipoNegocio;
  cidade: string;
  /** Opcional: leads anteriores ao campo (2026-12) não têm UF. */
  uf?: Uf | undefined;
  whatsapp: string;
  email?: string | undefined;
  cnpj?: string | undefined;
  mensagem?: string | undefined;
  origem: string;
}

export interface Lead extends NovoLead {
  id: string;
  status: StatusLead;
  criadoEm: Date;
}

/** Aceite LGPD: qual versão da política, quando e de qual IP (só o hash). */
export interface Consentimento {
  leadId: string;
  versaoPolitica: string;
  aceitoEm: Date;
  ipHash: string;
}

/** Leads não convertidos ficam guardados por este prazo (ADR 0009). */
export const RETENCAO_MESES = 12;

export function criarLead(dados: NovoLead, id: string, agora: Date): Lead {
  return { ...dados, id, status: 'novo', criadoEm: agora };
}

/** Leads criados antes desta data já passaram do prazo de retenção. */
export function inicioRetencao(agora: Date): Date {
  const data = new Date(agora);
  data.setUTCMonth(data.getUTCMonth() - RETENCAO_MESES);
  return data;
}
