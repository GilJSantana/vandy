import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { PAGINA_404, PAGINAS } from './paginas';

for (const pagina of [...PAGINAS, PAGINA_404]) {
  test(`${pagina} sem violações de acessibilidade (axe, WCAG 2.2 AA)`, async ({ page }) => {
    await page.goto(pagina);
    const { violations } = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`)).toEqual(
      [],
    );
  });
}
