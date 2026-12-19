import { expect, test } from '@playwright/test';

test('Contato no menu leva à página com os três caminhos e o formulário', async ({ page }) => {
  await page.goto('/');
  await page
    .getByRole('navigation', { name: 'Principal' })
    .getByRole('link', { name: 'Contato' })
    .click();
  await expect(page).toHaveURL(/\/contato$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Contato' })).toBeVisible();
  for (const caminho of ['Lojistas e compradores', 'Indústrias e marcas', 'Já é cliente']) {
    await expect(page.getByRole('heading', { level: 2, name: caminho })).toBeVisible();
  }
  await expect(
    page.getByRole('link', { name: /Acessar portal de pedidos/ }).first(),
  ).toHaveAttribute('href', 'https://vandy.meuspedidos.com.br');
  const form = page.locator('form.formulario');
  await expect(form.locator('input[name="origem"]')).toHaveValue('/contato');
  await expect(form.getByRole('combobox', { name: 'Estado' })).toHaveValue('SP');
});

test('"Ir para o cadastro" leva ao formulário da própria página', async ({ page }) => {
  await page.goto('/contato');
  await page.getByRole('link', { name: /Ir para o cadastro/ }).click();
  await expect(page).toHaveURL(/\/contato#quero-revender$/);
});
