// @ts-check
import { defineConfig } from 'astro/config';
import node from '@astrojs/node';

// Páginas são estáticas por padrão; rotas com `export const prerender = false` rodam no servidor.
export default defineConfig({
  adapter: node({ mode: 'standalone' }),
});
