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
    // Servidor standalone em primeiro plano (o `astro preview` do Astro 7 vira daemon).
    command: 'npm run build && node dist/server/entry.mjs',
    url: 'http://localhost:4321',
    reuseExistingServer: !CI,
    timeout: 180_000,
  },
});
