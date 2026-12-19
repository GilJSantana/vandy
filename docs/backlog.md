# Backlog e sprints

Cinco sprints de uma semana levam a Fase 1 ao ar. O site precisa estar publicado
antes da etapa 1 do Google Ads do piloto.

| Sprint | Entrega | Pronto quando |
| --- | --- | --- |
| 0 | Repositório base com Astro, `CLAUDE.md`, CI rodando, ambiente no PyCharm | Um PR de exemplo passa pelo CI |
| 1 | Home da Fase 1 em Astro com o conteúdo do canvas; app de homologação na Hostinger ligado à `main` | `hml.vandy.com.br` no ar com a home |
| 2 | Rota `/api/leads`, MariaDB com Drizzle, Turnstile, e-mail de aviso, política de privacidade | Um cadastro de teste chega ao banco e ao e-mail |
| 3 | Páginas Quem somos, Marcas e segmentos; "Monte seu mix" com conteúdo em Markdown; página 404 e redirecionamentos de links antigos | Todas as páginas da Fase 1 em homologação, aprovadas pelo dono da Vandy |
| 4 | App de produção ligado à `producao`, virada de DNS, Search Console, linha de base | Site em produção, botões levando à loja em `vandy.meuspedidos.com.br`, link antigo de produto testado, linha de base registrada |

## Sprint 0 — tarefas sugeridas (uma issue cada)

1. Criar o projeto Astro com TypeScript estrito, adaptador Node e `.nvmrc` com Node 22.
2. Montar a estrutura de pastas de `docs/arquitetura.md` com um caso de uso de exemplo e seu teste.
3. Configurar ESLint, Prettier, Vitest e `astro check`; scripts no `package.json`.
4. Configurar `pre-commit` (ou Husky + lint-staged) com ESLint, Prettier e verificação de segredos.
5. Criar `.github/workflows/ci.yml` (lint, tipos, testes, `npm audit`, build).
6. Ativar no GitHub: proteção da `main`, secret scanning, push protection, Dependabot e CodeQL.
7. `docker-compose.yml` com MariaDB na mesma versão da Hostinger.
8. Tokens da identidade visual em `src/styles/tokens.css` e layout base com cabeçalho e rodapé.

## Adiado

- **Redirecionamento de links antigos da loja** (Sprint 3, ADR 0004). Saiu do Sprint 3 em
  2026-12-03: depende do formato das URLs do catálogo, que a Mercos ainda não informou
  (`docs/roteiro-virada.md`). Até lá, link antigo que chegar a `vandy.com.br` cai na 404, que
  leva ao portal de pedidos. Volta ao backlog quando o formato chegar, e precisa estar
  pronto antes da virada de DNS (Sprint 4). Plano: lista fixa de prefixos em `src/config.ts`,
  301 para `URL_LOJA` com o mesmo caminho e host fixo (sem redirecionamento aberto), e teste
  de que caminhos fora da lista continuam em 404.

## Fora da Fase 1

- Painel para consultar leads (traz junto o parâmetro de destinatário — ADR 0008)
- Páginas por região para busca local
- Página dedicada "Represente sua marca"
- Conteúdo para o lojista alimentado pelo calendário do piloto
