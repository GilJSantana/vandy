# Vandy Representações — site institucional

Site institucional da Vandy Representações Comerciais em `vandy.com.br`.
Apresenta a empresa a lojistas e indústrias do esporte e fitness no estado de
São Paulo e capta novos clientes pelo formulário "Quero revender".

O catálogo, os preços e os pedidos continuam na loja Mercos, em
`pedidos.vandy.com.br`. O site não integra com a API da Mercos: só leva até a loja.

## Stack

| Parte | Tecnologia |
| --- | --- |
| Site | Astro + TypeScript (páginas estáticas, uma rota no servidor) |
| Formulário | Rota `/api/leads` (Astro com adaptador Node) |
| Banco | MariaDB 11.8 da Hostinger, Drizzle ORM e Drizzle Kit |
| Validação | Zod |
| Anti-robô | Cloudflare Turnstile |
| Testes | Vitest (unidade e integração), Playwright (e2e) |
| Hospedagem | Hostinger, aplicação Node.js com deploy pelo GitHub |
| CI | GitHub Actions |

## Começando

```bash
nvm use            # Node 22, fixado em .nvmrc
npm install
cp .env.example .env   # preencha os valores locais
docker compose up -d   # MariaDB local (mesma versão da Hostinger)
npm run dev            # http://localhost:4321
```

Comandos principais (definidos no `package.json` no sprint 0):

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Servidor local do Astro |
| `npm run check` | `astro check` + ESLint + Prettier |
| `npm test` | Testes de unidade (Vitest) |
| `npm run test:integracao` | Testes de integração contra MariaDB e Mailpit (`docker compose up -d` e `npm run build` antes) |
| `npm run test:e2e` | Playwright |
| `npm run build` | Build de produção (Astro + `dist/iniciar.mjs`) |
| `npm start` | Migra o banco, agenda a limpeza diária e sobe o servidor |
| `npm run db:generate` | Gera migração a partir do schema |
| `npm run db:migrate` | Aplica migrações |
| `npm run verificar:marcadores` | Lista marcadores `[ASSIM]` pendentes em `src/content/` |

## Dependências

O Dependabot abre PRs semanais para as dependências npm, exceto atualizações
major do `typescript`. O projeto está fixado no TypeScript 6 porque o
`@astrojs/check` (usado no `npm run check` e no CI) só aceita TypeScript 5 ou 6.
Quando ele passar a aceitar a versão 7, remova a regra `ignore` de
`.github/dependabot.yml` e atualize o `typescript`.

## Documentação

| Documento | Conteúdo |
| --- | --- |
| [docs/arquitetura.md](docs/arquitetura.md) | Visão C4, fluxos, ambientes, modelo de dados |
| [docs/adr/](docs/adr/README.md) | Registro das decisões de arquitetura |
| [docs/identidade-visual.md](docs/identidade-visual.md) | Cores, tipografia, componentes e tom de voz |
| [docs/conteudo-fase1.md](docs/conteudo-fase1.md) | Textos aprovados da home |
| [docs/pendencias-conteudo.md](docs/pendencias-conteudo.md) | O que falta por página, com a pergunta para o dono |
| [docs/backlog.md](docs/backlog.md) | Sprints e critérios de pronto |
| [docs/roteiro-virada.md](docs/roteiro-virada.md) | Passo a passo da troca de DNS |
| [CONTRIBUTING.md](CONTRIBUTING.md) | Branches, commits, PRs e definição de pronto |
| [SECURITY.md](SECURITY.md) | Medidas de segurança e como reportar problemas |
| [CLAUDE.md](CLAUDE.md) | Instruções para o Claude Code |

## Ambientes

| Ambiente | Endereço | Branch |
| --- | --- | --- |
| Local | `localhost:4321` | qualquer |
| Homologação | `hml.vandy.com.br` (com senha, `noindex`) | `main` |
| Produção | `vandy.com.br` | `producao` (protegida) |

## Responsável

Desenvolvimento: Gilmar de Jesus Santana — GSantana Soluções em Tecnologia.
