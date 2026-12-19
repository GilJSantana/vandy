import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { sitemapXml } from '../seo';

// Toda página pública entra aqui; o e2e confere que cada endereço responde 200 com a mesma canônica.
export const GET: APIRoute = async ({ site }) => {
  const segmentos = (await getCollection('segmentos')).sort((a, b) => a.data.ordem - b.data.ordem);
  const caminhos = [
    '/',
    '/quem-somos',
    '/marcas',
    '/quem-atendemos',
    '/onde-atendemos',
    '/para-industrias',
    '/contato',
    ...segmentos.map((s) => `/segmentos/${s.id}`),
    '/politica-de-privacidade',
  ];
  return new Response(sitemapXml(caminhos, site, new Date()));
};
