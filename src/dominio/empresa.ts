/** Fuso usado para saber em que ano estamos: a virada vale à meia-noite de Brasília. */
const FUSO = 'America/Sao_Paulo';

function anoEm(data: Date): number {
  return Number(new Intl.DateTimeFormat('en', { year: 'numeric', timeZone: FUSO }).format(data));
}

/**
 * Anos completos de mercado de quem começou em algum dia do ano `desde`.
 * Sem o dia exato, conta só anos com certeza completos: os anos-calendário inteiros
 * depois de `desde`. Começou em 2015 → 10 anos durante 2026, 11 a partir de 1º/1/2027.
 * O relógio é injetado (`hoje`); no site, é a data do build.
 */
export function anosDeMercado(desde: number, hoje: Date): number {
  if (!Number.isInteger(desde)) throw new Error('Ano de início inválido');
  return Math.max(0, anoEm(hoje) - desde - 1);
}
