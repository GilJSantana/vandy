/* global console, process */
// Varre o site gerado (dist/client) em busca de CPF, CNPJ, e-mail e telefone que não sejam
// da Vandy nem exemplos do formulário. Bloqueia o CI em qualquer branch: vazamento de dado
// pessoal não espera a produção. Rode depois de `npm run build`.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { procurarDadosPessoais } from '../src/dados-pessoais.mjs';

const PASTA = 'dist/client';
const geral = readFileSync('src/content/geral.yaml', 'utf8');
const home = readFileSync('src/content/home.yaml', 'utf8');
const whatsapp = geral.match(/whatsapp:\s*'(\d+)'/)?.[1];
if (!whatsapp) throw new Error('WhatsApp da Vandy não encontrado em src/content/geral.yaml');
const cnpj = geral.match(/cnpj:\s*'?([\d./-]+)/)?.[1];
if (!cnpj) throw new Error('CNPJ da Vandy não encontrado em src/content/geral.yaml');
const permitidos = {
  dominios: ['vandy.com.br'],
  // WhatsApp e CNPJ da Vandy e os exemplos (placeholder) dos campos do formulário.
  valores: [
    whatsapp,
    cnpj,
    ...[...home.matchAll(/exemplo:\s*([^,}\n]+)/g)].map((m) => m[1].trim()),
  ],
};

const achados = [];
let arquivos = 0;
for (const arquivo of readdirSync(PASTA, { recursive: true })) {
  if (!/\.(html|txt|xml|js|json|css|webmanifest)$/.test(arquivo)) continue;
  arquivos++;
  for (const { tipo, valor } of procurarDadosPessoais(
    readFileSync(join(PASTA, arquivo), 'utf8'),
    permitidos,
  )) {
    // Só o tipo e o arquivo na saída: o valor achado pode ser o próprio dado pessoal.
    achados.push(`${join(PASTA, arquivo)}: ${tipo} (${valor.length} caracteres)`);
  }
}
if (arquivos === 0) throw new Error(`Nada em ${PASTA}: rode npm run build antes`);
if (achados.length) {
  console.error(
    `${achados.length} possível(is) dado(s) pessoal(is) no site:\n${achados.join('\n')}`,
  );
  process.exit(1);
}
console.log(`Nenhum dado pessoal em ${arquivos} arquivos de ${PASTA}.`);
