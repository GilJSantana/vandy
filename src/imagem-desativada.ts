// Endpoint /_image do build de produção (astro.config.mjs). As imagens são geradas no
// build; em execução não há sharp, então nada é processado sob demanda.
import type { APIRoute } from 'astro';

export const GET: APIRoute = () => new Response(null, { status: 404 });
