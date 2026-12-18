import { describe, expect, it } from 'vitest';
import { nomeEstado, UFS } from './estados';

describe('nomeEstado', () => {
  it('traduz a sigla e devolve a desconhecida como veio', () => {
    expect(nomeEstado('MT')).toBe('Mato Grosso');
    expect(nomeEstado('XX')).toBe('XX');
  });
});

describe('UFS', () => {
  it('tem as 27 unidades da federação', () => {
    expect(UFS).toHaveLength(27);
    expect(UFS).toContain('SP');
  });
});
