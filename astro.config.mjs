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
  integrations: [
    {
      // Só no build de produção: o dist/ sai autossuficiente, sem node_modules (ADR 0011).
      // O dev continua com dependências externas e com o /_image padrão do Astro.
      name: 'dist-autossuficiente',
      hooks: {
        'astro:config:setup': ({ command, updateConfig }) => {
          if (command !== 'build') return;
          updateConfig({
            // sharp é binário nativo e só roda no build: as imagens saem nas páginas pré-renderizadas.
            vite: { ssr: { noExternal: true, external: ['sharp'] } },
            // Sem sharp em execução, o /_image padrão responderia 500; este responde 404.
            image: { endpoint: { entrypoint: './src/imagem-desativada.ts' } },
          });
        },
      },
    },
  ],
  // Sem blocos de código no site; o Shiki usaria estilos inline, barrados pela CSP.
  markdown: { syntaxHighlight: false },
  security: {
    // Atrás do proxy da Hostinger a URL da requisição não é a pública, e a checagem do
    // Astro responde com mensagem própria. /api/leads compara Origin com SITE_URL (ADR 0012).
    checkOrigin: false,
    // CSP em <meta> por página, com hash de cada script e estilo do build (ADR 0014).
    // O Turnstile da Cloudflare é a única origem externa. frame-ancestors e os demais
    // cabeçalhos ficam em src/cabecalhos-seguranca.ts.
    csp: {
      directives: [
        "default-src 'self'",
        "img-src 'self' data:",
        "connect-src 'self'",
        'frame-src https://challenges.cloudflare.com',
        "form-action 'self'",
        "base-uri 'self'",
        "object-src 'none'",
      ],
      scriptDirective: { resources: ["'self'", 'https://challenges.cloudflare.com'] },
    },
  },
});
