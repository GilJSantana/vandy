/* global console, process */
// Avisa quando os números do site (src/content/cobertura.yaml) passam de 3 meses sem revisão.
// Bloqueia a produção (CI na producao); na main só informa. Regras: docs/indicadores.md.
import { readFileSync } from 'node:fs';

const LIMITE_DIAS = 92;
const texto = readFileSync('src/content/cobertura.yaml', 'utf8');
const data = texto.match(/atualizadoEm:\s*(\d{4}-\d{2}-\d{2})/)?.[1];
if (!data) {
  console.error('src/content/cobertura.yaml sem atualizadoEm.');
  process.exit(1);
}
const dias = Math.floor((Date.now() - Date.parse(`${data}T00:00:00Z`)) / 86_400_000);
if (dias > LIMITE_DIAS) {
  console.error(
    `Indicadores de ${data} têm ${dias} dias (limite ${LIMITE_DIAS}). Exporte a carteira da ` +
      'Mercos e rode scripts/agregar-carteira.py (docs/indicadores.md).',
  );
  process.exit(1);
}
console.log(`Indicadores de ${data}: ${dias} dias, dentro do limite de ${LIMITE_DIAS}.`);
