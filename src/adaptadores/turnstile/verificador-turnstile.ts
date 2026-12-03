import type { VerificadorAntiRobo } from '../../portas/verificador-anti-robo';

const URL_VERIFICACAO = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

/** Cloudflare Turnstile. Qualquer falha (rede, tempo, resposta estranha) reprova. */
export class VerificadorTurnstile implements VerificadorAntiRobo {
  constructor(private readonly segredo: string) {}

  async verificar(token: string): Promise<boolean> {
    // Tokens do Turnstile têm até 2048 caracteres.
    if (!token || token.length > 2048) return false;
    try {
      const resposta = await fetch(URL_VERIFICACAO, {
        method: 'POST',
        body: new URLSearchParams({ secret: this.segredo, response: token }),
        signal: AbortSignal.timeout(5_000),
      });
      if (!resposta.ok) return false;
      const corpo = (await resposta.json()) as { success?: unknown };
      return corpo.success === true;
    } catch {
      return false;
    }
  }
}
