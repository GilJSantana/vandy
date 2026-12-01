export type TipoLead = 'revenda' | 'industria';
export type TipoNegocio = 'loja' | 'escola' | 'academia' | 'clube' | 'industria' | 'outro';
export type StatusLead = 'novo' | 'em contato' | 'virou cliente' | 'descartado';

export interface NovoLead {
  tipo: TipoLead;
  nome: string;
  empresa: string;
  tipoNegocio: TipoNegocio;
  cidade: string;
  whatsapp: string;
  email?: string;
  cnpj?: string;
  mensagem?: string;
  origem: string;
}

export interface Lead extends NovoLead {
  id: string;
  status: StatusLead;
  criadoEm: Date;
}

export function criarLead(dados: NovoLead, id: string, agora: Date): Lead {
  return { ...dados, id, status: 'novo', criadoEm: agora };
}
