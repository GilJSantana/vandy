export interface VerificadorAntiRobo {
  /** true quando o token prova que quem enviou é uma pessoa. */
  verificar(token: string): Promise<boolean>;
}
