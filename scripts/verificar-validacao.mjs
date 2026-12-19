/* global console, process */
// Falha enquanto algum item de docs/validacao-vandy.md estiver sem nome ou data de aprovação.
// Bloqueia a produção (CI na producao); na main só informa.
import { readFileSync } from 'node:fs';

const ARQUIVO = 'docs/validacao-vandy.md';
const linhas = readFileSync(ARQUIVO, 'utf8')
  .split('\n')
  .filter((l) => l.startsWith('|'))
  .slice(2) // cabeçalho e separador
  .map((l) =>
    l
      .split('|')
      .slice(1, -1)
      .map((c) => c.trim()),
  );
if (linhas.length === 0) {
  console.error(`${ARQUIVO} sem a tabela de itens.`);
  process.exit(1);
}

const pendentes = linhas
  .filter(([, , quem, data]) => !quem || !/^\d{4}-\d{2}-\d{2}$/.test(data ?? ''))
  .map(([item]) => item);
if (pendentes.length) {
  console.error(
    `${pendentes.length} de ${linhas.length} item(ns) sem validação da Vandy em ${ARQUIVO}:\n` +
      pendentes.map((i) => `  ${i}`).join('\n'),
  );
  process.exit(1);
}
console.log(`Todos os ${linhas.length} itens validados pela Vandy.`);
