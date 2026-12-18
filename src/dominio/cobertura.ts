/** Chave de comparação de nome de cidade: sem acento nem trema, minúscula, espaços únicos. */
export function chaveCidade(nome: string): string {
  return nome.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/\s+/g, ' ').trim();
}

/**
 * Casa os nomes da carteira (grafia da Mercos) com os municípios do IBGE.
 * Nome sem par volta em `faltando`: o build falha em vez de sumir com uma cidade do mapa.
 */
export function localizarCidades<M extends { nome: string }>(
  nomes: string[],
  municipios: M[],
): { encontrados: M[]; faltando: string[] } {
  const porChave = new Map(municipios.map((m) => [chaveCidade(m.nome), m]));
  const encontrados: M[] = [];
  const faltando: string[] = [];
  for (const nome of nomes) {
    const municipio = porChave.get(chaveCidade(nome));
    if (municipio) encontrados.push(municipio);
    else faltando.push(nome);
  }
  return { encontrados, faltando };
}
