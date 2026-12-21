import { describe, expect, it } from 'vitest';
import {
  canonica,
  dadosEstruturados,
  marcasEstruturadas,
  robotsTxt,
  sitemapXml,
  trilhaEstruturada,
} from './seo';

const PRODUCAO = new URL('https://vandy.com.br');
const HML = new URL('https://hml.vandy.com.br');

describe('canonica', () => {
  it('usa a origem do site e tira a barra final', () => {
    expect(canonica('/', PRODUCAO)).toBe('https://vandy.com.br/');
    expect(canonica('/marcas/', PRODUCAO)).toBe('https://vandy.com.br/marcas');
    expect(canonica('/segmentos/escola', HML)).toBe('https://hml.vandy.com.br/segmentos/escola');
  });

  it('falha no build sem SITE_URL', () => {
    expect(() => canonica('/', undefined)).toThrow('SITE_URL');
  });
});

describe('robotsTxt', () => {
  it('produção libera o site, sinaliza o uso por IA, bloqueia a API e aponta o sitemap', () => {
    expect(robotsTxt(PRODUCAO)).toBe(
      'User-agent: *\nContent-Signal: search=yes, ai-input=yes, ai-train=no\nDisallow: /api/\n\nSitemap: https://vandy.com.br/sitemap.xml\n',
    );
  });

  it('homologação e endereço local bloqueiam tudo', () => {
    expect(robotsTxt(HML)).toBe('User-agent: *\nDisallow: /\n');
    expect(robotsTxt(new URL('http://localhost:4321'))).toBe('User-agent: *\nDisallow: /\n');
    expect(robotsTxt(new URL('https://www.vandy.com.br'))).toBe('User-agent: *\nDisallow: /\n');
  });
});

describe('sitemapXml', () => {
  it('lista os endereços canônicos com a data do build', () => {
    const xml = sitemapXml(['/', '/marcas'], PRODUCAO, new Date('2026-12-18T21:00:00Z'));
    expect(xml).toContain(
      '<url><loc>https://vandy.com.br/</loc><lastmod>2026-12-18</lastmod></url>',
    );
    expect(xml).toContain(
      '<url><loc>https://vandy.com.br/marcas</loc><lastmod>2026-12-18</lastmod></url>',
    );
  });
});

describe('dadosEstruturados', () => {
  const empresa = {
    nome: 'Vandy Representações',
    descricao: 'Texto </script><b>',
    email: 'contato@exemplo.com',
    whatsapp: '5511999999999',
    desde: 2015,
    sede: { cidade: 'São Paulo', uf: 'SP' },
    servico: { nome: 'Representação comercial', descricao: 'Texto' },
  };

  it('monta Organization, WebSite e Service com endereços canônicos', () => {
    const dados = JSON.parse(dadosEstruturados(empresa, PRODUCAO));
    const [org, site, servico] = dados['@graph'];
    expect(org).toMatchObject({
      '@type': 'Organization',
      url: 'https://vandy.com.br/',
      logo: 'https://vandy.com.br/icon-512.png',
      telephone: '+5511999999999',
      foundingDate: '2015',
    });
    expect(site).toMatchObject({ '@type': 'WebSite', publisher: { '@id': org['@id'] } });
    expect(servico).toMatchObject({ '@type': 'Service', provider: { '@id': org['@id'] } });
  });

  it('publica só cidade, UF e país no endereço', () => {
    const [org] = JSON.parse(dadosEstruturados(empresa, PRODUCAO))['@graph'];
    expect(org.address).toEqual({
      '@type': 'PostalAddress',
      addressLocality: 'São Paulo',
      addressRegion: 'SP',
      addressCountry: 'BR',
    });
  });

  it('não deixa o texto fechar a tag script', () => {
    expect(dadosEstruturados(empresa, PRODUCAO)).not.toContain('<');
  });
});

describe('trilhaEstruturada', () => {
  it('numera os passos e usa endereços canônicos', () => {
    const dados = JSON.parse(
      trilhaEstruturada(
        [
          { nome: 'Vandy', caminho: '/' },
          { nome: 'Marcas', caminho: '/marcas/' },
        ],
        PRODUCAO,
      ),
    );
    expect(dados['@type']).toBe('BreadcrumbList');
    expect(dados.itemListElement[1]).toEqual({
      '@type': 'ListItem',
      position: 2,
      name: 'Marcas',
      item: 'https://vandy.com.br/marcas',
    });
  });
});

describe('marcasEstruturadas', () => {
  it('deixa de fora a marca sem relação comercial confirmada', () => {
    const dados = JSON.parse(
      marcasEstruturadas([
        { nome: 'A', resumo: 'a', relacaoConfirmada: false },
        { nome: 'B', resumo: 'b', relacaoConfirmada: true },
      ]),
    );
    expect(dados.itemListElement).toEqual([
      { '@type': 'ListItem', position: 1, item: { '@type': 'Brand', name: 'B', description: 'b' } },
    ]);
  });
});
