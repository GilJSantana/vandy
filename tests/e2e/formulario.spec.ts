import { expect, test, type Page } from '@playwright/test';
import { eq } from 'drizzle-orm';
import { criarBanco } from '../../src/adaptadores/drizzle/conexao';
import { leads } from '../../src/adaptadores/drizzle/schema';
import { variavel } from '../integracao/ambiente';

// Cada teste usa um IP próprio (simulando o proxy) para não esbarrar no limite por IP.
async function comIpProprio(page: Page) {
  const ip = `10.9.${Math.floor(Math.random() * 250)}.${Math.floor(Math.random() * 250)}`;
  await page.route('**/api/leads', (rota) =>
    rota.continue({ headers: { ...rota.request().headers(), 'x-forwarded-for': ip } }),
  );
}

async function preencher(page: Page, nome: string, whatsapp: string) {
  const form = page.locator('form.formulario');
  await form.getByRole('textbox', { name: 'Seu nome', exact: true }).fill(nome);
  await form.getByRole('textbox', { name: 'Empresa', exact: true }).fill('Loja E2E');
  await form.getByRole('combobox', { name: 'Tipo de negócio' }).selectOption('academia');
  await form.getByRole('textbox', { name: 'Cidade', exact: true }).fill('Bauru');
  await expect(form.getByRole('combobox', { name: 'Estado' })).toHaveValue('SP');
  await form.getByRole('textbox', { name: 'WhatsApp', exact: true }).fill(whatsapp);
  await form.getByLabel(/Autorizo/).check();
  // O widget de teste do Turnstile gera o token sozinho.
  await expect(form.locator('[name="cf-turnstile-response"]')).not.toHaveValue('', {
    timeout: 15_000,
  });
  await form.getByRole('button', { name: /Enviar solicitação/ }).click();
  return form.getByRole('status');
}

test('envia o cadastro: aparece o sucesso, o lead chega ao banco e o aviso ao e-mail', async ({
  page,
}) => {
  await comIpProprio(page);
  await page.goto('/?utm_source=e2e&outro=x#quero-revender');
  const nome = `E2E ${crypto.randomUUID()}`;

  const estado = await preencher(page, nome, '(14) 99876-5432');

  await expect(estado).toHaveText(/Recebemos seu cadastro/);
  await expect(estado).toBeFocused();
  await expect(
    page.locator('form.formulario').getByRole('textbox', { name: 'Seu nome', exact: true }),
  ).toHaveValue('');

  const banco = criarBanco(variavel('DATABASE_URL'));
  try {
    const [lead] = await banco.select().from(leads).where(eq(leads.nome, nome));
    expect(lead).toMatchObject({
      tipo: 'revenda',
      tipoNegocio: 'academia',
      uf: 'SP',
      whatsapp: '+5514998765432',
      origem: '/?utm_source=e2e',
    });
    await expect
      .poll(async () => {
        const r = await fetch(
          `http://127.0.0.1:8025/api/v1/search?query=${encodeURIComponent(`"ID: ${lead?.id}"`)}`,
        );
        return ((await r.json()) as { messages: unknown[] }).messages.length;
      })
      .toBe(1);
    await banco.delete(leads).where(eq(leads.nome, nome));
  } finally {
    await banco.$client.end();
  }
});

test('mostra o erro genérico quando o servidor recusa, e permite tentar de novo', async ({
  page,
}) => {
  await comIpProprio(page);
  await page.goto('/#quero-revender');

  const estado = await preencher(page, `E2E ${crypto.randomUUID()}`, '123');

  await expect(estado).toHaveText(/Não foi possível enviar agora/);
  await expect(estado).toBeFocused();
  await expect(
    page.locator('form.formulario').getByRole('textbox', { name: 'Seu nome', exact: true }),
  ).not.toHaveValue('');
});

test('a volta do envio sem JS mostra o resultado e limpa a URL', async ({ page }) => {
  await page.goto('/?envio=ok#quero-revender');
  await expect(page.locator('form.formulario').getByRole('status')).toHaveText(
    /Recebemos seu cadastro/,
  );
  await expect(page).toHaveURL(/\/#quero-revender$/);
});
