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

/** Agrupa municípios por região: região com mais cidades primeiro, cidades em ordem alfabética. */
export function agruparPorRegiao<M extends { nome: string; regiao: string }>(
  municipios: M[],
): { regiao: string; municipios: M[] }[] {
  const grupos = new Map<string, M[]>();
  for (const m of municipios) grupos.set(m.regiao, [...(grupos.get(m.regiao) ?? []), m]);
  const ordem = (a: string, b: string) => a.localeCompare(b, 'pt-BR');
  return [...grupos]
    .map(([regiao, lista]) => ({ regiao, municipios: lista.sort((a, b) => ordem(a.nome, b.nome)) }))
    .sort((a, b) => b.municipios.length - a.municipios.length || ordem(a.regiao, b.regiao));
}

/** Nome do estado pela sigla; sigla desconhecida volta como veio. */
export function nomeEstado(uf: string): string {
  return ESTADOS[uf] ?? uf;
}

const ESTADOS: Record<string, string> = {
  AC: 'Acre',
  AL: 'Alagoas',
  AP: 'Amapá',
  AM: 'Amazonas',
  BA: 'Bahia',
  CE: 'Ceará',
  DF: 'Distrito Federal',
  ES: 'Espírito Santo',
  GO: 'Goiás',
  MA: 'Maranhão',
  MT: 'Mato Grosso',
  MS: 'Mato Grosso do Sul',
  MG: 'Minas Gerais',
  PA: 'Pará',
  PB: 'Paraíba',
  PR: 'Paraná',
  PE: 'Pernambuco',
  PI: 'Piauí',
  RJ: 'Rio de Janeiro',
  RN: 'Rio Grande do Norte',
  RS: 'Rio Grande do Sul',
  RO: 'Rondônia',
  RR: 'Roraima',
  SC: 'Santa Catarina',
  SP: 'São Paulo',
  SE: 'Sergipe',
  TO: 'Tocantins',
};
