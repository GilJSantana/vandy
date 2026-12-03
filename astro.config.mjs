// @ts-check
/* global process */
import { defineConfig, envField } from 'astro/config';
import node from '@astrojs/node';

// SITE_URL vem do ambiente (hPanel, CI) ou do .env local, sem sobrescrever o ambiente.
// É a base da canônica, do sitemap e do robots.txt, gerados no build.
try {
  process.loadEnvFile();
} catch {
  // sem .env: vale o ambiente
}

// Páginas são estáticas por padrão; rotas com `export const prerender = false` rodam no servidor.
export default defineConfig({
  ...(process.env['SITE_URL'] && { site: process.env['SITE_URL'] }),
  // Corpo grande é recusado antes de chegar à rota; /api/leads ainda corta em 8 KB.
  adapter: node({ mode: 'standalone', bodySizeLimit: 64 * 1024 }),
  env: {
    schema: {
      // Chave pública do widget, embutida no HTML no build: precisa existir na hora do build.
      TURNSTILE_SITE_KEY: envField.string({ context: 'client', access: 'public' }),
    },
  },
  security: {
    // Atrás do proxy da Hostinger a URL da requisição não é a pública, e a checagem do
    // Astro responde com mensagem própria. /api/leads compara Origin com SITE_URL (ADR 0012).
    checkOrigin: false,
  },
});
