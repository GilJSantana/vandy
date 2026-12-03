import type { RepositorioLeads } from '../portas/repositorio-leads';
import type { VerificadorAntiRobo } from '../portas/verificador-anti-robo';

export const LIMITE_ENVIOS_POR_HORA = 5;

export interface Envio {
  /** Hash do IP com sal; o IP em si nunca chega aqui. */
  ipHash: string;
  /** Campo-isca: invisível para pessoas, robôs costumam preencher. */
  isca: string;
  tokenAntiRobo: string;
}

export interface PortasVerificarEnvio {
  repositorio: Pick<RepositorioLeads, 'contarEnvio'>;
  antiRobo: VerificadorAntiRobo;
}

/** Limite por IP → campo-isca → anti-robô (ADR 0010). Não diz qual falhou. */
export async function verificarEnvio(
  envio: Envio,
  portas: PortasVerificarEnvio,
  agora = new Date(),
): Promise<boolean> {
  const janela = new Date(agora);
  janela.setUTCMinutes(0, 0, 0);
  const envios = await portas.repositorio.contarEnvio(envio.ipHash, janela);
  if (envios > LIMITE_ENVIOS_POR_HORA) return false;
  if (envio.isca !== '') return false;
  return portas.antiRobo.verificar(envio.tokenAntiRobo);
}
