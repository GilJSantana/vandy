/* global console, process */
// Lista os marcadores [ASSIM] que ainda estão em src/content e sai com erro se houver algum.
// Bloqueia a produção (CI na producao); na main só informa. Pendências: docs/pendencias-conteudo.md.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

// Marcador = maiúsculas entre colchetes ([NÚMERO], [R$ VALOR], [Nº]); listas YAML como
// [Representações, Comerciais] e links Markdown [texto](url) não contam.
const MARCADOR = /\[[\p{Lu}\d][\p{Lu}\d\s$.,:/–ºª-]*\](?!\()/gu;

const encontrados = [];
for (const arquivo of readdirSync('src/content', { recursive: true })) {
  const caminho = join('src/content', arquivo);
  if (!/\.(ya?ml|md|mdx|json)$/.test(caminho)) continue;
  readFileSync(caminho, 'utf8')
    .split('\n')
    .forEach((linha, i) => {
      if (/^\s*#/.test(linha) && !caminho.endsWith('.md')) return; // comentário YAML
      for (const [marcador] of linha.matchAll(MARCADOR)) {
        encontrados.push(`${caminho}:${i + 1}  ${marcador}`);
      }
    });
}

if (encontrados.length) {
  console.error(`${encontrados.length} marcador(es) pendente(s):\n${encontrados.join('\n')}`);
  process.exit(1);
}
console.log('Nenhum marcador pendente.');
