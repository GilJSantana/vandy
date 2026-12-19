// Etapa 4 do plano (docs/execucao-por-etapas.md): links, chamadas para ação e marcas.
import { expect, test } from '@playwright/test';
import { URL_LOJA } from '../../src/config';
import { PAGINA_404, PAGINAS } from './paginas';

test('todo link interno de todas as páginas responde 200 e toda âncora existe', async ({
  page,
  request,
  baseURL,
}) => {
  const destinos = new Set<string>();
  for (const caminho of [...PAGINAS, PAGINA_404]) {
    await page.goto(caminho);
    for (const href of await page
      .locator('a[href]')
      .evaluateAll((as) => as.map((a) => (a as HTMLAnchorElement).href))) {
      // O pular-para-conteúdo da 404 aponta para ela mesma.
      if (href.startsWith(baseURL ?? '') && new URL(href).pathname !== PAGINA_404)
        destinos.add(href);
    }
  }
  const html = new Map<string, string>();
  const falhas: string[] = [];
  for (const destino of destinos) {
    const url = new URL(destino);
    const chave = url.pathname + url.search;
    if (!html.has(chave)) {
      const r = await request.get(chave);
      if (r.status() !== 200) falhas.push(`${chave}: ${r.status()}`);
      html.set(chave, await r.text());
    }
    const ancora = decodeURIComponent(url.hash.slice(1));
    if (ancora && !html.get(chave)?.includes(`id="${ancora}"`))
      falhas.push(`${destino}: sem #${ancora}`);
  }
  expect(falhas).toEqual([]);
  expect(destinos.size).toBeGreaterThan(10);
});

for (const caminho of PAGINAS) {
  test(`${caminho}: "Já sou cliente" leva ao portal e "Quero revender" ao formulário`, async ({
    page,
  }) => {
    await page.goto(caminho);
    const topo = page.locator('header');
    await expect(topo.getByRole('link', { name: 'Já sou cliente' })).toHaveAttribute(
      'href',
      URL_LOJA,
    );
    await topo.getByRole('link', { name: 'Quero revender' }).click();
    await expect(page).toHaveURL(/#quero-revender$/);
    await expect(page.locator('#quero-revender form.formulario')).toBeVisible();
  });
}

test('cada cartão de marca tem logo com texto alternativo, nome e resumo', async ({ page }) => {
  await page.goto('/marcas');
  const cartoes = page.locator('section.marca');
  expect(await cartoes.count()).toBeGreaterThanOrEqual(3);
  for (const cartao of await cartoes.all()) {
    await expect(cartao.locator('img')).toHaveAttribute('alt', /\S{3,}/);
    await expect(cartao.getByRole('heading', { level: 2 })).toHaveText(/\S/);
    await expect(cartao.locator('.marca__resumo')).toHaveText(/.{20,}/);
  }
});
