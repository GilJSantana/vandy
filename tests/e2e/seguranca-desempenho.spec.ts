import { expect, test, type Page } from '@playwright/test';
import { PAGINA_404, PAGINAS } from './paginas';

test('toda resposta leva os cabeçalhos de segurança (páginas, arquivos e /api/leads)', async ({
  request,
}) => {
  for (const caminho of [...PAGINAS, PAGINA_404, '/og.png', '/robots.txt', '/api/leads']) {
    const h = (await request.get(caminho)).headers();
    expect(h['strict-transport-security'], caminho).toBe('max-age=31536000');
    expect(h['x-content-type-options'], caminho).toBe('nosniff');
    expect(h['x-frame-options'], caminho).toBe('DENY');
    expect(h['content-security-policy'], caminho).toContain("frame-ancestors 'none'");
    expect(h['referrer-policy'], caminho).toBe('strict-origin-when-cross-origin');
    expect(h['permissions-policy'], caminho).toContain('camera=()');
  }
});

async function violacoesCsp(page: Page, acao: () => Promise<unknown>) {
  const violacoes: string[] = [];
  page.on('console', (m) => {
    if (/Content Security Policy/i.test(m.text())) violacoes.push(m.text());
  });
  await acao();
  return violacoes;
}

for (const caminho of [...PAGINAS, PAGINA_404]) {
  test(`${caminho}: CSP sem violações`, async ({ page }) => {
    const violacoes = await violacoesCsp(page, async () => {
      await page.goto(caminho, { waitUntil: 'load' });
      await expect(page.locator('meta[http-equiv="content-security-policy"]')).toHaveCount(1);
      // Tempo para o Turnstile montar o iframe nas páginas com formulário.
      await page.waitForTimeout(1500);
    });
    expect(violacoes).toEqual([]);
  });
}

// Teto do que cada página baixa do próprio site até carregar (HTML, CSS, JS, fontes e
// imagens, sem compressão). Em 2026-12 a mais pesada era /onde-atendemos, com 93 KB; subir o teto exige motivo.
// O Turnstile (Cloudflare) fica de fora: não depende de nós.
const ORCAMENTO_KB = 150;

for (const caminho of PAGINAS) {
  test(`${caminho}: baixa até ${ORCAMENTO_KB} KB do site`, async ({ page, baseURL }) => {
    let bytes = 0;
    page.on('response', async (r) => {
      if (!r.url().startsWith(baseURL ?? '')) return;
      bytes += (await r.body().catch(() => Buffer.alloc(0))).length;
    });
    await page.goto(caminho, { waitUntil: 'load' });
    console.info(`peso ${caminho}: ${Math.round(bytes / 1024)} KB`);
    expect(bytes / 1024).toBeLessThan(ORCAMENTO_KB);
  });
}
