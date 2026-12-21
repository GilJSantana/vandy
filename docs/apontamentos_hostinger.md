# Tarefa: Corrigir apontamentos de descoberta, SEO/JSON-LD, crawlers e HTTP em `hml.vandy.com.br` sem quebrar funcionalidades

Você vai trabalhar no repositório do projeto **Vandy** (`hml.vandy.com.br`, site gerado estaticamente em `public_html`, ex.: Astro, com rotas como `/`, `/quem-somos`, `/marcas`, `/politica-de-privacidade` e `/segmentos/*`).

## Regras obrigatórias (NÃO quebrar nada)
1. **Não quebre funcionalidades existentes:** preserve rotas, layouts, estilos, formulários, integrações (incluindo Cloudflare Turnstile e fluxo de leads) e assets em `_astro/`, `public_html/`, etc.
2. **Inspecione antes de editar:** leia primeiro `package.json`, configuração de build/deploy, `src/` (ou pasta equivalente), `public/` (ou arquivos estáticos gerados), `robots.txt`, `sitemap.xml` e eventuais regras de servidor (`.htaccess` / headers).
3. **Não invente dados reais:** use `[A CONFIRMAR / PREENCHER]` para informações institucionais ou URLs que não estejam explícitas no código (ex.: redes sociais `sameAs`, CNPJ/endereço exato se não constar no repo, URLs definitivas). Nunca invente ferramentas WebMCP/MCP que não existam de fato no sistema.
4. **Entregue um resumo claro:** ao final, liste o que foi alterado, o que depende de configuração no servidor/hospedagem (Hostinger/Cloudflare) e o que exige confirmação manual de dados da marca.

---

## Itens a analisar e implementar

### 1. `robots.txt` (Crawlers de IA, `Content-Signal` e `Sitemap`)
- Verificar `robots.txt` (e onde ele é gerado/copiado no build).
- Avaliar as regras para `GPTBot`, `ClaudeBot`, `ChatGPT-User`, `Google-Extended` e `PerplexityBot`:
  - Remover `Disallow` indevido apenas para os agentes que devem ter acesso conforme a estratégia do projeto, mantendo protegidas rotas privadas/internas se existirem.
- Adicionar diretiva `Content-Signal` (ex.: `Content-Signal: search=yes, ai-train=no` — ajustar conforme a política desejada para a Vandy).
- Garantir a declaração `Sitemap: https://hml.vandy.com.br/sitemap.xml` (ou domínio correspondente ao ambiente).

### 2. Sitemap (`sitemap.xml`) e `lastmod`
- Verificar como `sitemap.xml` é gerado (estático ou via integração de build).
- Garantir que todas as URLs relevantes tenham `<lastmod>` em formato ISO válido (`YYYY-MM-DD` ou W3C datetime) refletindo datas reais de atualização/build.

### 3. Status HTTP 404 real em páginas inexistentes
- Verificar por que uma URL inexistente não retornou HTTP `404` (ou `410`) na análise.
- Garantir página/rota de `404` e configuração de servidor/hospedagem para que URLs inexistentes retornem status `404` real (e não `200` soft-404 nem erro genérico indevido na homepage).

### 4. Dados Estruturados (`JSON-LD`) na Homepage (e páginas-chave)
- Implementar bloco(s) `<script type="application/ld+json">` válidos na homepage (e schemas complementares onde fizer sentido):
  - `Organization` (ou `LocalBusiness`, se aplicável ao modelo de atuação da Vandy): nome, `url`, `logo`, descrição, contato (`[PREENCHER]`), e `sameAs` com perfis oficiais confirmados (ex.: Instagram, LinkedIn, etc. — apenas URLs reais).
  - Outros tipos relevantes do schema.org (ex.: `WebSite` com `name`/`url`, e marcação estruturada de conteúdo/segmentos se aplicável).
- Validar que o JSON está sintaticamente válido e sem conflitos com o HTML renderizado.

### 5. Links institucionais na Homepage (Sobre, Contato, Legal)
- Verificar se a homepage possui links acessíveis e visíveis/semânticos para páginas institucionais:
  - Sobre (`quem-somos` ou rota equivalente)
  - Contato (seção/página de contato)
  - Políticas / Termos (`politica-de-privacidade` e/ou termos, se existir no projeto)
- Não poluir o layout; integrar de forma natural no header/footer existente.

### 6. `/llms.txt`
- Criar `/llms.txt` na raiz pública do site contendo:
  - Resumo objetivo do que é a Vandy e o que o site oferece.
  - Links para as páginas principais (`/`, `/quem-somos`, `/marcas`, `/segmentos/*`, `/politica-de-privacidade`, etc.).
  - Formatação limpa e bem estruturada em Markdown.

### 7. Resposta em Markdown (`Accept: text/markdown`) e `Link` Header (RFC 8288)
- Investigar como o servidor/camada de entrega responde a requisições com `Accept: text/markdown` e como emitir cabeçalhos HTTP (`Link`).
- Se o ambiente estático na Hostinger não permitir negociação dinâmica de conteúdo sem regra de servidor, documentar claramente o que pode ser feito via configuração de servidor/rewrite/headers e o que depende de suporte/configuração da hospedagem.
- Incluir ou configurar cabeçalho `Link` apontando para `/llms.txt` (e/ou alternativa Markdown quando aplicável), sem quebrar o carregamento normal de páginas HTML, CSS, JS ou endpoints.

### 8. WebMCP e `/.well-known/mcp/server-card.json`
- **Investigar primeiro** o aviso *"No WebMCP tools registered on page load. (the rendered homepage returned an error)"*: verificar se há algum erro de runtime/renderização na homepage ao carregar.
- Quanto a WebMCP (`navigator.modelContext.registerTool` ou atributos `toolname` / `tooldescription` em formulários) e `/.well-known/mcp/server-card.json` (SEP-1649):
  - Só implementar se fizer sentido real para a aplicação e sem expor operações inseguras ou não suportadas.
  - Caso não exista um servidor MCP real ativo para o site, **não inventar** endpoint funcional inexistente; documentar claramente o cenário e implementar apenas o que for seguro, válido e fiel ao escopo do projeto.

---

## Formato da resposta esperada
1. **Diagnóstico rápido** do que foi encontrado no código/configuração atual.
2. **Alterações realizadas** (arquivos criados/editados e o motivo de cada mudança).
3. **Checklist do que é estático vs. o que depende da Hostinger / Cloudflare / dados da Vandy**.
4. **Como testar** (comandos `curl` / verificações no navegador para `robots.txt`, `sitemap.xml`, status `404`, `/llms.txt`, headers e JSON-LD).

---

## Resultado (branch `fix/descoberta-seo`)

O site não é estático em `public_html`: é uma aplicação Node (Astro + `@astrojs/node`) atrás
do CDN da Hostinger (ADR 0002, 0011). O analisador rodou contra o **hml**, que é bloqueado
de propósito para robôs (`Disallow: /` e não entra em índice). Os apontamentos de robots e
crawlers no hml são, portanto, esperados e não devem ser "corrigidos" lá.

| # | Item | O que foi feito |
| --- | --- | --- |
| 1 | robots.txt | Produção ganhou `Content-Signal: search=yes, ai-input=yes, ai-train=no` (busca e respostas de IA sim, treino não). `/api/` continua bloqueado e o `Sitemap` continua declarado. O hml segue com `Disallow: /`. Fonte: `src/seo.ts`. |
| 2 | sitemap | Cada URL tem `<lastmod>` com a data do build (`YYYY-MM-DD`). As páginas são estáticas e só mudam quando o site é publicado. |
| 3 | 404 real | Já funcionava: o caminho inexistente responde 404 (`tests/e2e/nao-encontrada.spec.ts`). Sem mudança. |
| 4 | JSON-LD | A home publica `Organization` + `WebSite` com nome, URL, logo (`/icon-512.png`), descrição, e-mail, telefone, fundação e área atendida, tudo vindo de `src/content/`. Desde 2026-12-21 há também `address` (só cidade, UF e país), `Service`, `BreadcrumbList` nas páginas internas e as marcas confirmadas em `/marcas`. Não há `sameAs`: a Vandy não tem perfis oficiais (confirmado em 2026-12-21, `docs/pendencias-conteudo.md`). |
| 5 | Links institucionais | O rodapé já tinha Quem somos e Política de privacidade. Ganhou "Contato" (`/#quero-revender`) em `src/content/geral.yaml`. |
| 6 | `/llms.txt` | Gerado no build (`src/pages/llms.txt.ts`) só com textos de `src/content/`: resumo, páginas, segmentos e contato. |
| 7 | Markdown e `Link` | Na primeira versão ficou só o `<link rel="alternate">` em cada página. Desde 2026-12-21 a home também envia o cabeçalho `Link` e entrega o `/llms.txt` a quem pede `Accept: text/markdown` (ADR 0016). |
| 8 | WebMCP e server-card | Não há servidor MCP nem operação que um agente possa executar com segurança: o único endpoint é `/api/leads`, protegido por Turnstile. Nada foi publicado, para não anunciar ferramenta inexistente. O erro "rendered homepage returned an error" não se reproduz: a home responde 200, inclusive com `Accept: text/markdown` e com o user-agent ClaudeBot. O mais provável é que o analisador tenha respeitado o `Disallow: /` do hml. |

### Como testar (depois de publicar na produção)

```sh
curl -s https://vandy.com.br/robots.txt
curl -s https://vandy.com.br/sitemap.xml | head
curl -s -o /dev/null -w '%{http_code}\n' https://vandy.com.br/nao-existe
curl -s https://vandy.com.br/llms.txt
curl -s -D - -H 'Accept: text/markdown' https://vandy.com.br/ | head -30
curl -s https://vandy.com.br/ | grep -o '<script type="application/ld+json">.*</script>'
```

Valide o JSON-LD em <https://validator.schema.org/>. Rode o analisador contra a produção, não
contra o hml.
