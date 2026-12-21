/* global console, fetch, process, URL */
// Confere um site publicado, sem enviar nada pelo formulário (docs/execucao-por-etapas.md).
// Uso: npm run conferir:publicacao -- https://hml.vandy.com.br
const base = process.argv[2];
if (!base?.startsWith('https://')) {
  console.error('Uso: npm run conferir:publicacao -- https://hml.vandy.com.br');
  process.exit(2);
}
const origem = new URL(base).origin;
const falhas = [];
const conferir = (ok, texto) => (ok ? console.info(`ok    ${texto}`) : falhas.push(texto));
const buscar = (caminho, headers = {}) =>
  fetch(new URL(caminho, origem), { redirect: 'manual', headers });

const CABECALHOS = {
  'strict-transport-security': 'max-age=',
  'x-content-type-options': 'nosniff',
  'x-frame-options': 'DENY',
  'referrer-policy': 'strict-origin-when-cross-origin',
  'permissions-policy': 'camera=()',
  'content-security-policy': "frame-ancestors 'none'",
};

const home = await buscar('/');
conferir(home.status === 200, `/ responde ${home.status}`);
for (const [nome, trecho] of Object.entries(CABECALHOS)) {
  conferir(home.headers.get(nome)?.includes(trecho), `cabeçalho ${nome}`);
}

// Agentes de IA (ADR 0016). O HTML vem depois do Markdown: pega cache da CDN que ignore o Vary.
conferir(home.headers.get('link')?.includes('/llms.txt'), 'cabeçalho link para o /llms.txt');
for (const tipo of ['text/markdown', 'text/html']) {
  const r = await buscar('/', { Accept: tipo });
  conferir(r.headers.get('content-type')?.startsWith(tipo), `/ entrega ${tipo} a quem pede`);
}

const sitemap = await (await buscar('/sitemap.xml')).text();
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
conferir(urls.length > 0, `sitemap com ${urls.length} páginas`);
for (const url of urls) {
  conferir(new URL(url).origin === origem, `${url} é do próprio domínio`);
  const r = await buscar(new URL(url).pathname);
  const html = await r.text();
  conferir(r.status === 200, `${url} responde ${r.status}`);
  const canonica = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  conferir(canonica === url, `${url} tem canônica própria (${canonica ?? 'sem canônica'})`);
}

for (const [caminho, tipo] of [
  ['/og.png', 'image/png'],
  ['/robots.txt', 'text/plain'],
  ['/llms.txt', 'text/markdown'],
]) {
  const r = await buscar(caminho);
  conferir(
    r.status === 200 && r.headers.get('content-type')?.startsWith(tipo),
    `${caminho} responde ${r.status} como ${tipo}`,
  );
}
conferir(
  (await buscar('/pagina-que-nao-existe')).status === 404,
  '404 real em caminho desconhecido',
);

for (const falha of falhas) console.error(`FALHA ${falha}`);
console.info(falhas.length ? `${falhas.length} falha(s)` : 'tudo certo');
process.exit(falhas.length ? 1 : 0);
