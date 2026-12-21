import { expect, test } from '@playwright/test';

const tipo = (page: import('@playwright/test').Page) =>
  page.locator('form.formulario').getByRole('combobox', { name: 'Tipo de negócio' });

test('mix agrupa os itens por categoria', async ({ page }) => {
  await page.goto('/#mix-escola');
  const painel = page.locator('#mix-escola');
  await expect(painel.getByRole('list', { name: 'Óculos' })).toBeVisible();
  await expect(painel.getByRole('list', { name: 'Toucas' })).toBeVisible();
  await expect(painel.getByRole('list', { name: 'Natação' })).toBeVisible();
  await expect(painel.getByRole('list', { name: 'Meias' })).toBeVisible();
  await expect(painel.getByRole('list', { name: 'Mochilas' })).toBeVisible();
});

for (const mix of ['escola', 'loja', 'academia', 'clube']) {
  test(`"Quero este mix" de ${mix} abre o formulário com o tipo de negócio escolhido`, async ({
    page,
  }) => {
    await page.goto(`/#mix-${mix}`);
    await page
      .locator(`#mix-${mix}`)
      .getByRole('link', { name: /Quero este mix/ })
      .click();
    await expect(page).toHaveURL(/#quero-revender$/);
    await expect(tipo(page)).toHaveValue(mix);
  });
}

test('página de segmento leva ao formulário com o tipo de negócio escolhido', async ({ page }) => {
  await page.goto('/segmentos/academia');
  await page.getByRole('link', { name: 'Quero revender' }).last().click();
  await expect(tipo(page)).toHaveValue('academia');
});
