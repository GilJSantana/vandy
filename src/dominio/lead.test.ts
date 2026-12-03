import { expect, it } from 'vitest';
import { inicioRetencao } from './lead';

it('o prazo de retenção começa 12 meses antes de agora', () => {
  expect(inicioRetencao(new Date('2026-12-03T10:00:00Z'))).toEqual(
    new Date('2025-12-03T10:00:00Z'),
  );
});
