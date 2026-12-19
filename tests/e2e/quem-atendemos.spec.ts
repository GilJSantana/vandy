import { expect, test } from '@playwright/test';

test('Quem atendemos no menu leva à página com os perfis e a carteira', async ({ page }) => {
  await page.goto('/');
  await page
    .getByRole('navigation', { name: 'Principal' })
    .getByRole('link', { name: 'Quem atendemos' })
    .click();
  await expect(page).toHaveURL(/\/quem-atendemos$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Quem atendemos' })).toBeVisible();

  const perfis = page.locator('.perfil');
  await expect(perfis).toHaveCount(4);
  for (const segmento of ['loja', 'escola', 'academia', 'clube']) {
    await expect(page.locator(`.perfil a[href="/segmentos/${segmento}"]`)).toHaveCount(1);
  }
  await expect(perfis.first().locator('dd').first()).toHaveText(/\S/);

  const carteira = page.locator('section[aria-labelledby="carteira"]');
  await expect(carteira.locator('li').first()).toBeVisible();
  await expect(carteira.locator('.nota')).toContainText(/\d{4}\./);
  // Só o nome do segmento: nunca o número de clientes.
  for (const item of await carteira.locator('li').allTextContents()) {
    expect(item).not.toMatch(/\d/);
  }
});

test('home leva a todos os perfis', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: /Ver todos os perfis/ }).click();
  await expect(page).toHaveURL(/\/quem-atendemos$/);
});
