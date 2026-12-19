import { expect, test } from '@playwright/test';

// Caminhos desconhecidos, inclusive um com cara de link antigo da loja (ADR 0004).
const CAMINHOS = ['/pagina-que-nao-existe', '/produto/123/oculos', '/segmentos/inexistente'];

for (const caminho of CAMINHOS) {
  test(`${caminho} responde 404 real com a página de não encontrada`, async ({ page }) => {
    const resposta = await page.goto(caminho);
    expect(resposta?.status()).toBe(404);
    await expect(
      page.getByRole('heading', { level: 1, name: 'Página não encontrada' }),
    ).toBeVisible();
    await expect(page.getByRole('link', { name: 'Ver o catálogo' })).toHaveAttribute(
      'href',
      'https://vandy.meuspedidos.com.br',
    );
    await expect(page.getByRole('link', { name: 'Voltar ao início' })).toHaveAttribute('href', '/');
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
  });
}

test('POST em caminho desconhecido também responde 404', async ({ request }) => {
  expect((await request.post('/pagina-que-nao-existe')).status()).toBe(404);
});
