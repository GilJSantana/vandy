/* global Buffer, console */
// Gera public/og.png (1200×630), a imagem de compartilhamento das páginas (Open Graph).
// Usa os desenhos do logo em src/components/Logo.astro e as cores de src/styles/tokens.css,
// para nunca divergir da marca. Roda quando o logo ou as cores mudarem:
// `node scripts/gerar-imagem-social.mjs`.
import { readFileSync } from 'node:fs';
import sharp from 'sharp';

const [LARGURA, ALTURA] = [1200, 630];
const logo = readFileSync('src/components/Logo.astro', 'utf8');
const tokens = readFileSync('src/styles/tokens.css', 'utf8');
const token = (nome) => {
  const valor = tokens.match(new RegExp(`--${nome}:\\s*(#[0-9a-fA-F]{6})`))?.[1];
  if (!valor) throw new Error(`Token --${nome} não encontrado em tokens.css`);
  return valor;
};
const caminhos = [...logo.matchAll(/<path(\s+class="destaque")?\s+d="([^"]+)"/g)].map(
  ([, destaque, d]) =>
    `<path fill="${destaque ? token('cor-acao') : token('cor-texto')}" d="${d}"/>`,
);
if (caminhos.length === 0) throw new Error('Nenhum <path> encontrado em Logo.astro');

// viewBox do logo: 372×110. O logo ocupa ~60% da largura, centralizado.
const escala = (LARGURA * 0.6) / 372;
const [x, y] = [(LARGURA - 372 * escala) / 2, (ALTURA - 110 * escala) / 2];
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${LARGURA}" height="${ALTURA}">
  <rect width="100%" height="100%" fill="${token('cor-fundo')}"/>
  <rect y="${ALTURA - 12}" width="100%" height="12" fill="${token('cor-acao')}"/>
  <g transform="translate(${x} ${y}) scale(${escala})">${caminhos.join('')}</g>
</svg>`;

await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toFile('public/og.png');
console.log(`public/og.png: ${LARGURA}×${ALTURA}, ${caminhos.length} desenhos do logo`);
