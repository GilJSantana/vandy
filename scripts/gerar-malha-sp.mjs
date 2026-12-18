/* global console, fetch */
// Gera src/assets/mapa/sp.json a partir da malha oficial do IBGE (dados públicos).
// Roda só quando a malha mudar: `node scripts/gerar-malha-sp.mjs`.
// Saída: contorno do estado e o desenho de cada município, já projetados em SVG.
import { writeFileSync } from 'node:fs';

const API = 'https://servicodados.ibge.gov.br/api';
const MALHA = `${API}/v3/malhas/estados/35?formato=application/vnd.geo%2Bjson&qualidade=minima`;
const LARGURA = 1000;

const json = async (url) => {
  const resposta = await fetch(url);
  if (!resposta.ok) throw new Error(`IBGE respondeu ${resposta.status} para ${url}`);
  return resposta.json();
};

const [estado, municipios, nomes] = await Promise.all([
  json(MALHA),
  json(`${MALHA}&intrarregiao=municipio`),
  json(`${API}/v1/localidades/estados/35/municipios`),
]);

const aneis = (g) => (g.type === 'Polygon' ? g.coordinates : g.coordinates.flat());
const pontos = estado.features.flatMap((f) => aneis(f.geometry).flat());
const lons = pontos.map((p) => p[0]);
const lats = pontos.map((p) => p[1]);
const [minLon, maxLon, minLat, maxLat] = [
  Math.min(...lons),
  Math.max(...lons),
  Math.min(...lats),
  Math.max(...lats),
];
// Equirretangular com correção pela latitude média: suficiente na escala de um estado.
const fator = Math.cos((((minLat + maxLat) / 2) * Math.PI) / 180);
const escala = LARGURA / ((maxLon - minLon) * fator);
const altura = Math.ceil((maxLat - minLat) * escala);
const r = (n) => Math.round(n * 10) / 10;
const caminho = (g) =>
  aneis(g)
    .map(
      (anel) =>
        'M' +
        anel
          .map(
            ([lon, lat]) => `${r((lon - minLon) * fator * escala)} ${r((maxLat - lat) * escala)}`,
          )
          .join('L') +
        'Z',
    )
    .join('');

const porCodigo = new Map(nomes.map((m) => [String(m.id), m]));
const saida = {
  fonte: 'IBGE, malha municipal (qualidade mínima)',
  viewBox: `0 0 ${LARGURA} ${altura}`,
  contorno: estado.features.map((f) => caminho(f.geometry)).join(''),
  municipios: municipios.features.map((f) => ({
    codigo: f.properties.codarea,
    nome: porCodigo.get(f.properties.codarea)?.nome,
    // Região geográfica intermediária do IBGE (2017): usada no filtro por região.
    regiao: porCodigo.get(f.properties.codarea)?.['regiao-imediata']['regiao-intermediaria'].nome,
    d: caminho(f.geometry),
  })),
};
if (saida.municipios.some((m) => !m.nome || !m.regiao))
  throw new Error('Município da malha sem nome ou região no IBGE');
writeFileSync('src/assets/mapa/sp.json', JSON.stringify(saida));
console.info(`${saida.municipios.length} municípios, viewBox ${saida.viewBox}`);
