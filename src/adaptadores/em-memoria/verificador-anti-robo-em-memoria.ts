import type { VerificadorAntiRobo } from '../../portas/verificador-anti-robo';

export class VerificadorAntiRoboEmMemoria implements VerificadorAntiRobo {
  readonly tokens: string[] = [];

  constructor(private readonly aprova = true) {}

  verificar(token: string): Promise<boolean> {
    this.tokens.push(token);
    return Promise.resolve(this.aprova);
  }
}
