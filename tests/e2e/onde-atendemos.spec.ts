import { expect, test } from '@playwright/test';

test('mapa destaca as cidades atendidas e a busca filtra lista e mapa', async ({ page }) => {
  await page.goto('/onde-atendemos');
  const mapa = page.getByRole('img', { name: /Mapa do estado de São Paulo/ });
  await expect(mapa).toBeVisible();
  const cidades = page.locator('.mapa__cidade');
  const lista = page.getByRole('region', { name: 'Cidades na carteira no estado de São Paulo' });
  await expect(lista.getByRole('listitem')).toHaveCount(await cidades.count());

  await page.getByLabel('Buscar cidade').fill('birigui');
  await expect(lista.getByRole('listitem').filter({ visible: true })).toHaveText(['Birigui']);
  await expect(page.locator('.mapa__cidade--busca')).toHaveCount(1);

  await page.getByLabel('Buscar cidade').fill('cidade que não existe');
  await expect(page.getByRole('status')).toContainText('Nenhuma cidade da carteira');
});

test.describe('sem JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('a lista completa aparece e a busca fica oculta', async ({ page }) => {
    await page.goto('/onde-atendemos');
    await expect(page.getByLabel('Buscar cidade')).toBeHidden();
    await expect(page.locator('#cidades-sp ~ ul li').first()).toBeVisible();
  });
});
