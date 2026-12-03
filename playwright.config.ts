import { defineConfig, devices } from '@playwright/test';

const CI = !!process.env['CI'];
// Porta própria: na 4321 costuma estar o `astro dev`, que o reuseExistingServer testaria por engano.
const SITE = 'http://localhost:4329';

export default defineConfig({
  testDir: 'tests/e2e',
  forbidOnly: CI,
  retries: CI ? 1 : 0,
  reporter: CI ? 'github' : 'list',
  use: { baseURL: SITE, trace: 'retain-on-failure' },
  projects: [
    { name: 'desktop', use: devices['Desktop Chrome'] },
    { name: 'celular', use: devices['Pixel 7'] },
  ],
  webServer: {
    // Servidor completo (migrações + Astro), como em produção. O .env local não
    // sobrescreve as variáveis abaixo nem as do CI.
    command: 'npm run build && node --env-file-if-exists=.env dist/iniciar.mjs',
    env: {
      PORT: new URL(SITE).port,
      SITE_URL: SITE,
      // Chaves de teste públicas da Cloudflare: o widget sempre aprova.
      TURNSTILE_SITE_KEY: '1x00000000000000000000AA',
      TURNSTILE_SECRET_KEY: '1x0000000000000000000000000000000AA',
      // Só no teste: o Mailpit usa certificado autoassinado.
      NODE_TLS_REJECT_UNAUTHORIZED: '0',
    },
    url: SITE,
    reuseExistingServer: !CI,
    timeout: 180_000,
  },
});
