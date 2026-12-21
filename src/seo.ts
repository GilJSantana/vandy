import { URL_PRODUCAO } from './config';

/** Política de uso por IA (contentsignals.org): busca e respostas sim, treino não. */
const CONTENT_SIGNAL = 'search=yes, ai-input=yes, ai-train=no';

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
  return `User-agent: *\nContent-Signal: ${CONTENT_SIGNAL}\nDisallow: /api/\n\nSitemap: ${canonica('/sitemap.xml', site)}\n`;
}

/** lastmod é a data do build: as páginas são estáticas e só mudam quando o site é publicado. */
export function sitemapXml(caminhos: string[], site: URL | undefined, build: Date): string {
  const lastmod = build.toISOString().slice(0, 10);
  const urls = caminhos
    .map((c) => `  <url><loc>${canonica(c, site)}</loc><lastmod>${lastmod}</lastmod></url>`)
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;
}

interface Empresa {
  nome: string;
  descricao: string;
  email: string;
  /** 55 + DDD + número, só dígitos. */
  whatsapp: string;
  desde: number;
  sede: { cidade: string; uf: string };
  servico: { nome: string; descricao: string };
}

const AREA_ATENDIDA = { '@type': 'State', name: 'São Paulo' };

/** "<" escapado: o texto vai dentro de <script> e não pode fechar a tag. */
function paraScript(dados: object): string {
  return JSON.stringify({ '@context': 'https://schema.org', ...dados }).replace(/</g, '\\u003c');
}

/** JSON-LD Organization, WebSite e Service da home, só com dados confirmados em src/content/. */
export function dadosEstruturados(empresa: Empresa, site: URL | undefined): string {
  const url = canonica('/', site);
  return paraScript({
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${url}#organizacao`,
        name: empresa.nome,
        url,
        logo: canonica('/icon-512.png', site),
        description: empresa.descricao,
        email: empresa.email,
        telephone: `+${empresa.whatsapp}`,
        foundingDate: String(empresa.desde),
        address: {
          '@type': 'PostalAddress',
          addressLocality: empresa.sede.cidade,
          addressRegion: empresa.sede.uf,
          addressCountry: 'BR',
        },
        areaServed: AREA_ATENDIDA,
      },
      {
        '@type': 'WebSite',
        '@id': `${url}#site`,
        name: empresa.nome,
        url,
        inLanguage: 'pt-BR',
        publisher: { '@id': `${url}#organizacao` },
      },
      {
        '@type': 'Service',
        '@id': `${url}#servico`,
        name: empresa.servico.nome,
        serviceType: empresa.servico.nome,
        description: empresa.servico.descricao,
        provider: { '@id': `${url}#organizacao` },
        areaServed: AREA_ATENDIDA,
      },
    ],
  });
}

export interface Passo {
  nome: string;
  caminho: string;
}

/** JSON-LD BreadcrumbList: do início até a página atual. */
export function trilhaEstruturada(passos: Passo[], site: URL | undefined): string {
  return paraScript({
    '@type': 'BreadcrumbList',
    itemListElement: passos.map((p, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: p.nome,
      item: canonica(p.caminho, site),
    })),
  });
}

/** JSON-LD da página de marcas: só as que têm a relação comercial confirmada. */
export function marcasEstruturadas(
  marcas: { nome: string; resumo: string; relacaoConfirmada: boolean }[],
): string {
  return paraScript({
    '@type': 'ItemList',
    itemListElement: marcas
      .filter((m) => m.relacaoConfirmada)
      .map((m, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        item: { '@type': 'Brand', name: m.nome, description: m.resumo },
      })),
  });
}
