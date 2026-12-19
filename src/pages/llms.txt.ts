import type { APIRoute } from 'astro';
import { getCollection, getEntry } from 'astro:content';
import { URL_LOJA } from '../config';
import { canonica } from '../seo';

// Resumo em Markdown para agentes de IA (llmstxt.org), montado só com textos de src/content/.
export const GET: APIRoute = async ({ site }) => {
  const geral = (await getEntry('geral', 'layout'))?.data;
  const home = (await getEntry('home', 'home'))?.data;
  const paginas = await getCollection('paginas');
  const politica = await getEntry('politica', 'politica');
  if (!geral || !home || !politica) throw new Error('Conteúdo do llms.txt não encontrado');
  const pagina = (id: string) => paginas.find((p) => p.id === id)?.data;
  const quemSomos = pagina('quem-somos');
  const marcas = pagina('marcas');
  const ondeAtendemos = pagina('onde-atendemos');
  const industrias = pagina('para-industrias');
  const contato = pagina('contato');
  const quemAtendemos = pagina('quem-atendemos');
  if (!quemSomos || !marcas || !ondeAtendemos || !industrias || !contato || !quemAtendemos)
    throw new Error('Páginas do llms.txt não encontradas');
  const segmentos = (await getCollection('segmentos')).sort((a, b) => a.data.ordem - b.data.ordem);
  const link = (titulo: string, caminho: string, descricao: string) =>
    `- [${titulo}](${canonica(caminho, site)}): ${descricao}`;

  const texto = `# ${geral.nomeSite}

> ${home.abertura.subtitulo}

${quemSomos.descricao}

## Páginas

${link('Início', '/', home.abertura.subtitulo)}
${link(quemSomos.titulo, '/quem-somos', quemSomos.descricao)}
${link(marcas.titulo, '/marcas', marcas.descricao)}
${link(ondeAtendemos.titulo, '/onde-atendemos', ondeAtendemos.descricao)}
${link(quemAtendemos.titulo, '/quem-atendemos', quemAtendemos.descricao)}
${link(industrias.titulo, '/para-industrias', industrias.descricao)}
${link(contato.titulo, '/contato', contato.descricao)}
${link(politica.data.titulo, '/politica-de-privacidade', politica.data.descricao)}

## Segmentos atendidos

${segmentos.map((s) => link(s.data.titulo, `/segmentos/${s.id}`, s.data.descricao)).join('\n')}

## Contato e pedidos

- E-mail: ${geral.contato.email}
- Formulário para revender: ${canonica('/#quero-revender', site)}
- Portal de pedidos para clientes (catálogo e preços): ${URL_LOJA}
`;
  return new Response(texto, { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } });
};
