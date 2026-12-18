import { describe, expect, it } from 'vitest';
import { agruparPorCategoria } from './mix';

describe('agruparPorCategoria', () => {
  it('segue a ordem das categorias, mantém a ordem dos itens e omite grupos vazios', () => {
    const grupos = agruparPorCategoria([
      { nome: 'Sunga', categoria: 'moda-praia' as const },
      { nome: 'Óculos A', categoria: 'oculos' as const },
      { nome: 'Óculos B', categoria: 'oculos' as const },
    ]);
    expect(grupos.map((g) => g.categoria)).toEqual(['oculos', 'moda-praia']);
    expect(grupos[0]?.itens.map((i) => i.nome)).toEqual(['Óculos A', 'Óculos B']);
  });
});
