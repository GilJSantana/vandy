// @ts-check
import { defineConfig } from 'astro/config';
import node from '@astrojs/node';

// Páginas são estáticas por padrão; rotas com `export const prerender = false` rodam no servidor.
export default defineConfig({
  // Corpo grande é recusado antes de chegar à rota; /api/leads ainda corta em 8 KB.
  adapter: node({ mode: 'standalone', bodySizeLimit: 64 * 1024 }),
  security: {
    // Atrás do proxy da Hostinger a URL da requisição não é a pública, e a checagem do
    // Astro responde com mensagem própria. /api/leads compara Origin com SITE_URL (ADR 0012).
    checkOrigin: false,
  },
});
