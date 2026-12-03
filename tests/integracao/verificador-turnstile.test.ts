import { expect, it } from 'vitest';
import { VerificadorTurnstile } from '../../src/adaptadores/turnstile/verificador-turnstile';

// Chaves de teste públicas da Cloudflare (sempre aprova / sempre reprova).
// https://developers.cloudflare.com/turnstile/troubleshooting/testing/
const APROVA = '1x0000000000000000000000000000000AA';
const REPROVA = '2x0000000000000000000000000000000AA';
const TOKEN = 'XXXX.DUMMY.TOKEN.XXXX';

it('aprova com a chave de teste que sempre passa', async () => {
  expect(await new VerificadorTurnstile(APROVA).verificar(TOKEN)).toBe(true);
});

it('reprova com a chave de teste que sempre falha', async () => {
  expect(await new VerificadorTurnstile(REPROVA).verificar(TOKEN)).toBe(false);
});

it('reprova token vazio ou grande demais sem chamar a Cloudflare', async () => {
  const v = new VerificadorTurnstile(APROVA);
  expect(await v.verificar('')).toBe(false);
  expect(await v.verificar('x'.repeat(2049))).toBe(false);
});
