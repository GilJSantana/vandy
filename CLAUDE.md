# CLAUDE.md

Instruções para o Claude Code neste repositório. Leia também `docs/arquitetura.md`
e os ADRs em `docs/adr/` antes de propor mudanças de estrutura.

## O projeto em uma frase

Site institucional da Vandy Representações em Astro + TypeScript, publicado como
aplicação Node.js na Hostinger. Páginas estáticas; só `/api/leads` roda no servidor.
A loja (catálogo, preços, pedidos) fica na Mercos em `vandy.meuspedidos.com.br` e
NÃO há integração com a API da Mercos.

## Comandos

- `npm run dev` — servidor local
- `npm run check` — `astro check` + ESLint (rode antes de concluir qualquer tarefa)
- `npm test` — Vitest (unidade, em `src/`)
- `npm run test:integracao` — Vitest contra MariaDB e Mailpit (`docker compose up -d` e `npm run build` antes)
- `npm run test:e2e` — Playwright
- `npm run build` — build de produção (Astro + `dist/iniciar.mjs`)
- `npm start` — migra o banco, agenda a limpeza diária e sobe o servidor (ADR 0011)
- `npm run db:generate` / `npm run db:migrate` — migrações Drizzle
- `npm run verificar:marcadores` — lista marcadores `[ASSIM]` em `src/content/` (bloqueia a produção)
- `npm run verificar:indicadores` — falha se os números do site passam de 3 meses (bloqueia a produção; `docs/indicadores.md`)
- `npm run verificar:dados-pessoais` — falha se o site gerado tiver CPF, CNPJ, e-mail ou telefone de terceiros (rode depois do build; bloqueia em qualquer branch)
- `npm run verificar:validacao` — falha enquanto a Vandy não aprovar todos os itens de `docs/validacao-vandy.md` (bloqueia a produção)
- `npm run conferir:publicacao -- <url>` — confere um site publicado (páginas, canônicas, cabeçalhos); `docs/execucao-por-etapas.md`

## Arquitetura: portas e adaptadores

```
src/dominio/       entidades e regras; NÃO importa nada de fora de src/dominio
src/casos-de-uso/  orquestra domínio + portas
src/portas/        interfaces (RepositorioLeads, Notificador, VerificadorAntiRobo)
src/adaptadores/   implementações (drizzle/, smtp/, turnstile/, em-memoria/)
src/pages/         páginas Astro e api/leads.ts (entrada)
src/content/       textos em Markdown ou YAML com schema Zod
src/composicao.ts  ÚNICO lugar que liga portas a adaptadores
tests/             integração (tests/integracao/) e e2e (tests/e2e/)
```

Regras:
- O domínio não importa Astro, Drizzle, Zod de entrada HTTP nem nada de `adaptadores/`.
- Casos de uso recebem portas por parâmetro; nunca instanciam adaptadores.
- Rotas e páginas chamam casos de uso; não acessam o banco direto.
- Teste de unidade fica ao lado do código (`registrar-lead.test.ts` junto de
  `registrar-lead.ts`). `tests/` só recebe testes de integração e e2e.

## Como trabalhar

1. Antes de codar, proponha um plano curto e espere aprovação em tarefas com mais de um arquivo.
2. Teste primeiro: todo caso de uso novo nasce com teste usando `adaptadores/em-memoria/`.
3. Mudanças pequenas e focadas; uma tarefa por branch (`feat/...`, `fix/...`, `docs/...`).
4. Commits em Conventional Commits, em português (`feat: adiciona rota de leads`).
5. Decisão de arquitetura nova ou alterada = novo ADR em `docs/adr/` (copie `0000-template.md`).
6. Ao terminar: `npm run check` e `npm test` passando.

## Regras que não podem ser quebradas

- Nunca fazer push direto na `main` ou na `producao`; tudo entra por PR (o hook `pre-push`
  bloqueia localmente; no GitHub, a proteção da `main` faz o mesmo no servidor).
- Nunca escrever segredo em código, teste, exemplo ou commit. Valores só no `.env` local
  (ignorado pelo git) e nas variáveis do hPanel. `.env.example` só com nomes.
- Todo link para a loja usa a constante `URL_LOJA` (`https://vandy.meuspedidos.com.br`),
  definida em um único lugar. Nunca escrever o endereço solto nos componentes.
- Redirecionamentos têm destino fixo na configuração. Nunca redirecionar para um endereço
  vindo da URL ou do formulário (redirecionamento aberto).
- Texto do site muda em `src/content/`, não dentro dos componentes.
- Não inventar números, depoimentos, prazos ou clientes. Dado que falta vira marcador
  `[ASSIM]` e entra em `docs/pendencias-conteudo.md`, com a pergunta exata para o dono.
- Dados pessoais nunca vão para logs. Erros registram o ID do lead, não nome ou telefone.
- Migrações só acrescentam. Remover coluna exige duas versões (deixar de usar, depois remover).
- Nunca insira referências ao Co-authored-by nas descrições de commits, PRs ou ADRs. Referências só em comentários de código.
## Formulário `/api/leads`

Ordem obrigatória: checar `Origin` → limite por IP → campo-isca → Turnstile →
validação Zod → gravar lead + consentimento numa transação → avisar por e-mail →
responder. Resposta de erro nunca revela qual verificação falhou.

## Identidade visual

Siga `docs/identidade-visual.md`. Cores, fontes e espaçamentos vêm dos tokens
(CSS custom properties), nunca de valores soltos. Contraste mínimo 4,5:1 para texto.
Referência visual da home: `docs/design/home-fase1.dc.html`.

## Hospedagem

- Hostinger acompanha `main` (homologação) e `producao` (produção).
- Variáveis de ambiente ficam no hPanel de cada aplicação.
- Migrações rodam no comando de inicialização da aplicação (`npm start` → `dist/iniciar.mjs`),
  antes do servidor subir.
- Node 22.
