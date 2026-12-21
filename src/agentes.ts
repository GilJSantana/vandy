// Home legível por agentes de IA (ADR 0016): cabeçalho Link para o /llms.txt e o próprio
// /llms.txt no lugar do HTML quando o cliente prefere Markdown. Aplicado por
// scripts/iniciar.ts antes do servidor do Astro, porque as páginas são arquivos estáticos.
const MARKDOWN = 'text/markdown; charset=utf-8';
const RESUMO = '/llms.txt';

/** Só quem cita text/markdown, e com preferência sobre HTML; "*\/*" continua recebendo HTML. */
export function prefereMarkdown(accept: string | undefined): boolean {
  const pesos = new Map<string, number>();
  for (const parte of (accept ?? '').toLowerCase().split(',')) {
    const [tipo = '', ...parametros] = parte.split(';').map((p) => p.trim());
    const q = parametros.find((p) => p.startsWith('q='))?.slice(2);
    const peso = q === undefined ? 1 : Number(q);
    pesos.set(tipo, Number.isFinite(peso) ? peso : 0);
  }
  const markdown = pesos.get('text/markdown') ?? 0;
  const html = pesos.get('text/html') ?? 0;
  // Empate: vale a ordem em que o cliente escreveu.
  if (markdown === html) {
    const tipos = [...pesos.keys()];
    return markdown > 0 && tipos.indexOf('text/markdown') < tipos.indexOf('text/html');
  }
  return markdown > html;
}

interface Pedido {
  url?: string | undefined;
  method?: string | undefined;
  headers: { accept?: string | undefined };
}

export function atenderAgentes(
  pedido: Pedido,
  resposta: { setHeader(nome: string, valor: string): unknown },
): void {
  const [caminho, busca] = (pedido.url ?? '').split('?', 2);
  if (caminho === RESUMO) resposta.setHeader('Content-Type', MARKDOWN);
  if (caminho !== '/' || (pedido.method !== 'GET' && pedido.method !== 'HEAD')) return;
  resposta.setHeader('Link', `<${RESUMO}>; rel="alternate"; type="text/markdown"`);
  // Sem Vary, um cache entregaria o Markdown a um navegador.
  resposta.setHeader('Vary', 'Accept');
  if (!prefereMarkdown(pedido.headers.accept)) return;
  resposta.setHeader('Content-Type', MARKDOWN);
  pedido.url = busca === undefined ? RESUMO : `${RESUMO}?${busca}`;
}
