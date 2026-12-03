import { expect, test } from '@playwright/test';
import { PAGINAS } from './paginas';

const SITE = 'http://localhost:4321';

test('sitemap lista todas as páginas, cada uma com título, descrição e canônica próprios', async ({
  page,
  request,
}) => {
  const sitemap = await (await request.get('/sitemap.xml')).text();
  const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  expect(locs).toEqual(PAGINAS.map((p) => new URL(p, SITE).href));

  const titulos = new Set<string>();
  const descricoes = new Set<string>();
  for (const loc of locs) {
    const resposta = await page.goto(loc ?? '');
    expect(resposta?.status(), loc).toBe(200);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', loc ?? '');
    const descricao = await page.locator('meta[name="description"]').getAttribute('content');
    expect(descricao?.length, loc).toBeGreaterThan(50);
    titulos.add(await page.title());
    descricoes.add(descricao ?? '');
  }
  expect(titulos.size).toBe(locs.length);
  expect(descricoes.size).toBe(locs.length);
});

test('robots.txt fora da produção bloqueia tudo', async ({ request }) => {
  expect(await (await request.get('/robots.txt')).text()).toBe('User-agent: *\nDisallow: /\n');
});
