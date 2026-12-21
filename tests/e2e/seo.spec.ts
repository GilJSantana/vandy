import { expect, test } from '@playwright/test';
import { PAGINAS } from './paginas';

test('sitemap lista todas as páginas, cada uma com título, descrição e canônica próprios', async ({
  page,
  request,
  baseURL,
}) => {
  const sitemap = await (await request.get('/sitemap.xml')).text();
  const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  expect(locs).toEqual(PAGINAS.map((p) => new URL(p, baseURL).href));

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

test('home publica JSON-LD válido de Organization, WebSite e Service', async ({ page }) => {
  await page.goto('/');
  const json = await page.locator('script[type="application/ld+json"]').textContent();
  const tipos = JSON.parse(json ?? '')['@graph'].map((n: { '@type': string }) => n['@type']);
  expect(tipos).toEqual(['Organization', 'WebSite', 'Service']);
});

test('páginas internas publicam a trilha, e /marcas também as marcas', async ({
  page,
  baseURL,
}) => {
  for (const caminho of PAGINAS.filter((p) => p !== '/')) {
    await page.goto(caminho);
    const blocos = (await page.locator('script[type="application/ld+json"]').allTextContents()).map(
      (t) => JSON.parse(t),
    );
    const trilha = blocos.find((b) => b['@type'] === 'BreadcrumbList');
    expect(trilha?.itemListElement.at(-1).item, caminho).toBe(new URL(caminho, baseURL).href);
    expect(trilha.itemListElement.at(-1).name, caminho).not.toContain('·');
    expect(trilha.itemListElement, caminho).toHaveLength(caminho.startsWith('/segmentos/') ? 3 : 2);
    expect(blocos.some((b) => b['@type'] === 'ItemList')).toBe(caminho === '/marcas');
  }
});

test('home aponta o llms.txt no Link e o entrega a quem pede Markdown', async ({ request }) => {
  const html = await request.get('/', { headers: { Accept: 'text/html,*/*;q=0.8' } });
  expect(html.headers()['content-type']).toContain('text/html');
  expect(html.headers()['link']).toContain('</llms.txt>; rel="alternate"');
  expect(html.headers()['vary']).toContain('Accept');

  const md = await request.get('/', { headers: { Accept: 'text/markdown' } });
  expect(md.status()).toBe(200);
  expect(md.headers()['content-type']).toBe('text/markdown; charset=utf-8');
  expect(md.headers()['vary']).toContain('Accept');
  expect(md.headers()['x-content-type-options']).toBe('nosniff');
  const resumo = await request.get('/llms.txt');
  expect(resumo.headers()['content-type']).toBe('text/markdown; charset=utf-8');
  expect(await md.text()).toBe(await resumo.text());
});

test('llms.txt lista as páginas do sitemap', async ({ request }) => {
  const resposta = await request.get('/llms.txt');
  expect(resposta.status()).toBe(200);
  const texto = await resposta.text();
  const sitemap = await (await request.get('/sitemap.xml')).text();
  for (const [, loc] of sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)) {
    expect(texto).toContain(`(${loc})`);
  }
});

test('cada página tem Open Graph com a URL canônica e a imagem de compartilhamento', async ({
  page,
  request,
  baseURL,
}) => {
  const og = (p: string) => page.locator(`meta[property="og:${p}"]`);
  for (const caminho of PAGINAS) {
    await page.goto(caminho);
    const canonica = await page.locator('link[rel="canonical"]').getAttribute('href');
    await expect(og('url'), caminho).toHaveAttribute('content', canonica ?? '');
    await expect(og('title')).toHaveAttribute('content', await page.title());
    await expect(og('description')).toHaveAttribute(
      'content',
      (await page.locator('meta[name="description"]').getAttribute('content')) ?? '',
    );
    await expect(og('locale')).toHaveAttribute('content', 'pt_BR');
  }
  const imagem = await og('image').getAttribute('content');
  expect(imagem).toBe(new URL('/og.png', baseURL).href);
  const resposta = await request.get(imagem ?? '');
  expect(resposta.status()).toBe(200);
  expect(resposta.headers()['content-type']).toBe('image/png');
});

test('404 tem Open Graph sem URL, porque não tem canônica', async ({ page }) => {
  await page.goto('/pagina-que-nao-existe');
  await expect(page.locator('meta[property="og:url"]')).toHaveCount(0);
  await expect(page.locator('meta[property="og:image"]')).toHaveCount(1);
});
