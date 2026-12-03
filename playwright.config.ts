import { defineConfig, devices } from '@playwright/test';

const CI = !!process.env['CI'];

export default defineConfig({
  testDir: 'tests/e2e',
  forbidOnly: CI,
  retries: CI ? 1 : 0,
  reporter: CI ? 'github' : 'list',
  use: { baseURL: 'http://localhost:4321', trace: 'retain-on-failure' },
  projects: [
    { name: 'desktop', use: devices['Desktop Chrome'] },
    { name: 'celular', use: devices['Pixel 7'] },
  ],
  webServer: {
    // Servidor completo (migrações + Astro), como em produção. O .env local não
    // sobrescreve as variáveis abaixo nem as do CI.
    command: 'npm run build && node --env-file-if-exists=.env dist/iniciar.mjs',
    env: {
      PORT: '4321',
      SITE_URL: 'http://localhost:4321',
      // Chaves de teste públicas da Cloudflare: o widget sempre aprova.
      TURNSTILE_SITE_KEY: '1x00000000000000000000AA',
      TURNSTILE_SECRET_KEY: '1x0000000000000000000000000000000AA',
      // Só no teste: o Mailpit usa certificado autoassinado.
      NODE_TLS_REJECT_UNAUTHORIZED: '0',
    },
    url: 'http://localhost:4321',
    reuseExistingServer: !CI,
    timeout: 180_000,
  },
});
