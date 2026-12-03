import { URL_PRODUCAO } from './config';

/** Endereço canônico: origem do SITE_URL do build + caminho sem barra final. */
export function canonica(caminho: string, site: URL | undefined): string {
  if (!site) throw new Error('SITE_URL ausente no build: canônica, sitemap e robots dependem dela');
  return new URL(caminho.replace(/(.)\/$/, '$1'), site).href;
}

/** Produção libera tudo menos a API; homologação e qualquer outro endereço bloqueiam tudo. */
export function robotsTxt(site: URL | undefined): string {
  if (new URL(canonica('/', site)).origin !== new URL(URL_PRODUCAO).origin) {
    return 'User-agent: *\nDisallow: /\n';
  }
  return `User-agent: *\nDisallow: /api/\n\nSitemap: ${canonica('/sitemap.xml', site)}\n`;
}

export function sitemapXml(caminhos: string[], site: URL | undefined): string {
  const urls = caminhos.map((c) => `  <url><loc>${canonica(c, site)}</loc></url>`).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;
}
