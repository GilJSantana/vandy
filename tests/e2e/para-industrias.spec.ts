import { expect, test } from '@playwright/test';

test('botão de /para-industrias abre o formulário com "Indústria ou marca" selecionado', async ({
  page,
}) => {
  await page.goto('/para-industrias');
  await expect(page.getByRole('heading', { name: 'Perfil da carteira' })).toBeVisible();
  await page.getByRole('link', { name: 'Represente sua marca' }).first().click();
  await expect(page).toHaveURL(/#quero-revender$/);
  await expect(
    page.locator('form.formulario').getByRole('combobox', { name: 'Tipo de negócio' }),
  ).toHaveValue('industria');
});

test('valor desconhecido em ?negocio= não muda o formulário', async ({ page }) => {
  await page.goto('/?negocio=qualquer#quero-revender');
  await expect(
    page.locator('form.formulario').getByRole('combobox', { name: 'Tipo de negócio' }),
  ).toHaveValue('');
});
