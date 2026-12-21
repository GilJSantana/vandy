# 0016. Home em Markdown para agentes de IA, negociada no processo

- **Status:** Aceito
- **Data:** 2026-12-21
- **Decisores:** Gilmar de Jesus Santana

## Contexto

O analisador da Hostinger aponta que a home não oferece Markdown (`Accept: text/markdown`) nem
o cabeçalho `Link`. Isso tinha sido descartado porque as páginas são arquivos estáticos, fora
do alcance do middleware do Astro. Desde o ADR 0014, `scripts/iniciar.ts` recebe toda
requisição antes do Astro, e o `/llms.txt` já resume o site em Markdown.

## Decisão

- `src/agentes.ts`, chamado por `scripts/iniciar.ts`, põe na home
  `Link: </llms.txt>; rel="alternate"; type="text/markdown"` e `Vary: Accept`.
- Quem prefere `text/markdown` a `text/html` recebe na home o conteúdo do `/llms.txt`.
  `*/*` e navegadores continuam recebendo HTML.
- O `/llms.txt` sai como `text/markdown`.
- Não há WebMCP nem cartão de servidor MCP: não existe servidor MCP, e a única ação do site é
  o cadastro, que exige aceite da política e Turnstile feitos pela própria pessoa.

## Alternativas consideradas

- **Renderizar as páginas no servidor:** perde as páginas estáticas para atender um cabeçalho.
- **Uma versão em Markdown de cada página:** o `/llms.txt` já descreve e aponta todas elas.

## Consequências

- Nova página não exige nada aqui: basta entrar no `/llms.txt`, o que o e2e já confere.
- Se a CDN guardar a home ignorando o `Vary`, um navegador pode receber Markdown. O
  `npm run conferir:publicacao` testa isso depois de cada publicação.
