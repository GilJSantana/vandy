import type { APIRoute } from 'astro';
import { robotsTxt } from '../seo';

// Gerado no build a partir do SITE_URL: hml bloqueia tudo, produção libera.
export const GET: APIRoute = ({ site }) => new Response(robotsTxt(site));
