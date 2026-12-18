import { expect, test } from '@playwright/test';

const lista = (page: import('@playwright/test').Page) =>
  page.getByRole('region', { name: 'Cidades na carteira no estado de São Paulo' });

test('mapa destaca as cidades da carteira e a busca filtra lista e mapa', async ({ page }) => {
  await page.goto('/onde-atendemos');
  await expect(page.getByRole('img', { name: /Mapa do estado de São Paulo/ })).toBeVisible();
  const cidades = page.locator('.mapa__cidade');
  await expect(lista(page).getByRole('listitem')).toHaveCount(await cidades.count());

  await page.getByLabel('Buscar cidade').fill('birigui');
  await expect(lista(page).getByRole('listitem').filter({ visible: true })).toHaveText(['Birigui']);
  await expect(page.locator('.mapa__cidade--busca')).toHaveCount(1);

  await page.getByLabel('Buscar cidade').fill('cidade que não existe');
  await expect(page.getByRole('status')).toContainText('Nenhuma cidade da carteira');
});

test('filtro por região mostra só as cidades da região, na lista e no mapa', async ({ page }) => {
  await page.goto('/onde-atendemos');
  await page.getByLabel('Região', { exact: true }).selectOption('Campinas');
  const regiao = lista(page).getByRole('region', { name: /Região de Campinas/ });
  await expect(regiao).toBeVisible();
  await expect(lista(page).getByRole('region').filter({ visible: true })).toHaveCount(1);
  const visiveis = await regiao.getByRole('listitem').count();
  await expect(page.locator('.mapa__cidade--busca')).toHaveCount(visiveis);
});

test('clique no mapa abre o painel com a região e as vizinhas da carteira', async ({ page }) => {
  await page.goto('/onde-atendemos');
  await page.locator('.mapa__cidade[data-chave="jundiai"]').click({ force: true });
  const painel = page.locator('[data-detalhe-conteudo]');
  await expect(painel.getByRole('heading', { name: 'Jundiaí' })).toBeVisible();
  await expect(painel).toContainText('Região de Campinas');
  await expect(painel).toContainText('Outras cidades da carteira na região');
});

test('pelo teclado, a cidade da lista abre o mesmo painel', async ({ page }) => {
  await page.goto('/onde-atendemos');
  const botao = lista(page).getByRole('button', { name: 'Bauru' });
  await botao.focus();
  await page.keyboard.press('Enter');
  await expect(botao).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('[data-detalhe-conteudo]')).toContainText('Região de Bauru');
});

test('tabela de cidades por estado, sem número de clientes', async ({ page }) => {
  await page.goto('/onde-atendemos');
  const tabela = page.getByRole('table');
  await expect(tabela.getByRole('rowheader').first()).toHaveText('São Paulo (SP)');
  await expect(tabela.getByRole('columnheader')).toHaveText(['Estado', 'Cidades na carteira']);
});

test.describe('sem JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('a lista completa por região aparece e os filtros ficam ocultos', async ({ page }) => {
    await page.goto('/onde-atendemos');
    await expect(page.getByLabel('Buscar cidade')).toBeHidden();
    await expect(page.getByLabel('Região', { exact: true })).toBeHidden();
    await expect(lista(page).getByRole('heading', { name: /Região de São Paulo/ })).toBeVisible();
    await expect(lista(page).getByRole('listitem').first()).toBeVisible();
  });
});
