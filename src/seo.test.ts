import { describe, expect, it } from 'vitest';
import { canonica, robotsTxt, sitemapXml } from './seo';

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
  it('produção libera o site, bloqueia a API e aponta o sitemap', () => {
    expect(robotsTxt(PRODUCAO)).toBe(
      'User-agent: *\nDisallow: /api/\n\nSitemap: https://vandy.com.br/sitemap.xml\n',
    );
  });

  it('homologação e endereço local bloqueiam tudo', () => {
    expect(robotsTxt(HML)).toBe('User-agent: *\nDisallow: /\n');
    expect(robotsTxt(new URL('http://localhost:4321'))).toBe('User-agent: *\nDisallow: /\n');
    expect(robotsTxt(new URL('https://www.vandy.com.br'))).toBe('User-agent: *\nDisallow: /\n');
  });
});

describe('sitemapXml', () => {
  it('lista os endereços canônicos', () => {
    const xml = sitemapXml(['/', '/marcas'], PRODUCAO);
    expect(xml).toContain('<loc>https://vandy.com.br/</loc>');
    expect(xml).toContain('<loc>https://vandy.com.br/marcas</loc>');
  });
});
