/** Ordem de exibição das categorias no Monte seu mix; os nomes ficam em geral.yaml (categoriasMix). */
export const CATEGORIAS_MIX = ['oculos', 'toucas', 'moda-praia', 'meias', 'mochilas'] as const;
export type CategoriaMix = (typeof CATEGORIAS_MIX)[number];

/** Agrupa os itens por categoria, na ordem de CATEGORIAS_MIX, sem grupos vazios. */
export function agruparPorCategoria<T extends { categoria: CategoriaMix }>(
  itens: T[],
): { categoria: CategoriaMix; itens: T[] }[] {
  return CATEGORIAS_MIX.map((categoria) => ({
    categoria,
    itens: itens.filter((i) => i.categoria === categoria),
  })).filter((g) => g.itens.length > 0);
}
