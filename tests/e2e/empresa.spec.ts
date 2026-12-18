import { expect, test } from '@playwright/test';
import { anosDeMercado } from '../../src/dominio/empresa';

test('números da Vandy com anos calculados no build', async ({ page }) => {
  await page.goto('/');
  const numeros = page.getByRole('region', { name: 'A Vandy em números' });
  await expect(numeros).toContainText('Desde 2015');
  await expect(numeros).toContainText(String(anosDeMercado(2015, new Date())));
  await expect(numeros).toContainText('44');
  await expect(numeros).toContainText('89');
  // Estados, marcas e categorias: regras em docs/indicadores.md.
  for (const [rotulo, valor] of [
    ['Estados na carteira', '6'],
    ['Marcas representadas', '3'],
    ['Categorias de produtos', '3'],
  ] as const) {
    await expect(numeros.locator('.numero', { hasText: rotulo }).locator('dd')).toHaveText(valor);
  }
  await expect(numeros).toContainText('Números revisados em 3 de dezembro de 2026.');
});

test('WhatsApp formatado com link wa.me e mensagem inicial; e-mail com mailto', async ({
  page,
}) => {
  await page.goto('/#quero-revender');
  const whatsapp = page.getByRole('link', { name: '(11) 99192-6890' }).first();
  await expect(whatsapp).toHaveAttribute('href', /^https:\/\/wa\.me\/5511991926890\?text=.+/);
  await expect(page.getByRole('link', { name: 'representacoes@vandy.com.br' })).toHaveAttribute(
    'href',
    'mailto:representacoes@vandy.com.br',
  );
});
