import { expect, test, type Page } from '@playwright/test';
import { PAGINA_404, PAGINAS } from './paginas';

// Teste de teclado nas duas larguras de referência: desktop a 1440px, celular a 390px.
const TELA = {
  desktop: { width: 1440, height: 900 },
  celular: { width: 390, height: 844 },
} as const;

test.beforeEach(async ({ page }, info) => {
  await page.setViewportSize(TELA[info.project.name as keyof typeof TELA]);
});

interface Parada {
  elemento: string;
  visivel: boolean;
  contorno: boolean;
}

/** Percorre a página com Tab até o foco sair do documento; devolve cada parada. */
async function percorrer(page: Page): Promise<Parada[]> {
  const paradas: Parada[] = [];
  for (let i = 0; i < 150; i++) {
    await page.keyboard.press('Tab');
    const parada = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement | null;
      if (!el || el === document.body) return null;
      const r = el.getBoundingClientRect();
      const estilo = getComputedStyle(el);
      return {
        elemento: el.outerHTML.slice(0, 90),
        visivel: r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight,
        // O widget do Turnstile (iframe em Shadow DOM) desenha o próprio foco, da Cloudflare.
        contorno: !!el.closest('.cf-turnstile') || estilo.outlineStyle !== 'none',
      };
    });
    // Fim: o foco saiu do documento ou deu a volta e voltou ao primeiro elemento.
    if (!parada || parada.elemento === paradas[0]?.elemento) break;
    paradas.push(parada);
  }
  return paradas;
}

for (const pagina of [...PAGINAS, PAGINA_404]) {
  test(`${pagina}: Tab passa por tudo com foco visível e sem rolagem lateral`, async ({ page }) => {
    await page.goto(pagina);
    const paradas = await percorrer(page);

    expect(paradas[0]?.elemento).toContain('class="pular"');
    expect(paradas.length).toBeGreaterThan(5);
    expect(paradas.filter((p) => !p.visivel).map((p) => p.elemento)).toEqual([]);
    expect(paradas.filter((p) => !p.contorno).map((p) => p.elemento)).toEqual([]);
    const lateral = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    expect(lateral).toBeLessThanOrEqual(0);
  });
}

test('pular para o conteúdo leva o foco ao main', async ({ page }) => {
  await page.goto('/quem-somos');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await expect(page.locator('main')).toBeFocused();
});

test.describe('Monte seu mix', () => {
  test('Enter e Espaço escolhem o segmento', async ({ page }) => {
    await page.goto('/');
    const academia = page.getByRole('button', { name: 'Academia ou estúdio' });
    await academia.focus();
    await page.keyboard.press('Enter');
    await expect(academia).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#mix-academia')).toBeVisible();
    await expect(page.locator('#mix-escola')).toBeHidden();

    const clube = page.getByRole('button', { name: 'Clube ou triathlon' });
    await page.keyboard.press('Tab');
    await expect(clube).toBeFocused();
    await page.keyboard.press('Space');
    await expect(clube).toHaveAttribute('aria-pressed', 'true');
    await expect(academia).toHaveAttribute('aria-pressed', 'false');
    await expect(page.locator('#mix-clube')).toBeVisible();
    await expect(page.locator('#mix-academia')).toBeHidden();
  });

  test('endereço #mix-<segmento> abre com o segmento escolhido', async ({ page }) => {
    await page.goto('/#mix-loja');
    await expect(page.getByRole('button', { name: 'Loja de artigos esportivos' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await expect(page.locator('#mix-loja')).toBeVisible();
    await expect(page.locator('#mix-escola')).toBeHidden();
  });

  test('cartão de "Quem atendemos" acionado pelo teclado escolhe o mix', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: /Clubes e triathlon/ }).focus();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/#mix-clube$/);
    await expect(page.locator('#mix-clube')).toBeVisible();
    await expect(page.locator('#mix-escola')).toBeHidden();
  });

  test('cada mix leva à página do segmento', async ({ page }) => {
    await page.goto('/#mix-escola');
    await page.getByRole('link', { name: /^Mais sobre o segmento\s*: Escola de natação$/ }).click();
    await expect(page).toHaveURL(/\/segmentos\/escola$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Escola de natação' })).toBeVisible();
  });

  test.describe('sem JavaScript', () => {
    test.use({ javaScriptEnabled: false });

    test('os quatro mixes aparecem em sequência e o seletor fica oculto', async ({ page }) => {
      await page.goto('/');
      for (const id of ['escola', 'loja', 'academia', 'clube']) {
        await expect(page.locator(`#mix-${id}`)).toBeVisible();
      }
      await expect(page.getByRole('button', { name: 'Academia ou estúdio' })).toBeHidden();
    });
  });
});
