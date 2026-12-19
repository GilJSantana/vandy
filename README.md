# Vandy Representações — site institucional

Site institucional da Vandy Representações Comerciais em `vandy.com.br`.
Apresenta a empresa a lojistas e indústrias do esporte e fitness no estado de
São Paulo e capta novos clientes pelo formulário "Quero revender".

O catálogo, os preços e os pedidos continuam na loja Mercos, em
`vandy.meuspedidos.com.br`. O site não integra com a API da Mercos: só leva até a loja.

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
| `npm run test:integracao` | Testes de integração contra MariaDB e Mailpit (`docker compose up -d` e `npm run build` antes). Os arquivos rodam em sequência, porque compartilham o banco e a limpeza do `iniciar.mjs` |
| `npm run test:e2e` | Playwright |
| `npm run build` | Build de produção (Astro + `dist/iniciar.mjs`) |
| `npm start` | Migra o banco, agenda a limpeza diária e sobe o servidor |
| `npm run db:generate` | Gera migração a partir do schema |
| `npm run db:migrate` | Aplica migrações |
| `npm run verificar:marcadores` | Lista marcadores `[ASSIM]` pendentes em `src/content/` |

## Publicação

O `npm run build` gera um `dist/` autossuficiente: o servidor do Astro, o
`iniciar.mjs` e as migrações (`dist/drizzle`) já levam todas as dependências
embutidas. Para rodar em produção, basta o `dist/` e o comando `node iniciar.mjs`
dentro dele (ou `npm start` na raiz), sem `node_modules`. O teste de integração
`tests/integracao/rota-leads.test.ts` confere isso a cada PR: ele copia só o
`dist/` para uma pasta temporária e sobe a aplicação de lá.

As imagens são geradas no build. Em produção não há `sharp`, e o endpoint
`/_image` responde 404. No `npm run dev`, o Astro continua processando as
imagens normalmente.

## Quando o deploy falha

A Hostinger costuma mostrar só "Deployment failed unexpectedly". O `npm start`
(`dist/iniciar.mjs`) registra cada etapa no log de execução da aplicação no hPanel
e também em `logs/inicializacao.log`, ao lado do `iniciar.mjs` (`dist/logs/` quando
o repositório inteiro é publicado). Se o arquivo não puder ser gravado, a subida
continua só com o log do console. Nenhuma
linha traz valor de variável nem dado pessoal: o valor de toda variável cujo nome
contém `SENHA`, `SECRET`, `SALT`, `PASS`, `TOKEN` ou `URL` vira `***`. Em qualquer
falha o processo termina com código 1.

Uma subida normal registra, em ordem:

```
variáveis: ok
migrações: pasta em /…/dist/drizzle/, existe=sim
migrações: usando /…/dist/drizzle/
banco: conectado
migrações aplicadas: 0
servidor: subindo
```

| Linha | O que verificar |
| --- | --- |
| `Cannot find package '…'` | O `dist/` não foi gerado por este `npm run build` (as dependências deveriam estar embutidas). Refaça o build e confira se o `dist/` publicado é o novo. |
| `Entry file not found` logo após um build sem erros (no log do deploy, não no da aplicação) | Com o framework Astro, a Hostinger procura o *Entry file* dentro do *Output directory*. Em Deployments → Deployment settings, use `dist` como *Output directory* e `iniciar.mjs` como *Entry file*, sem repetir `dist/`. |
| Nenhuma linha | O build falhou antes (veja o log do build) ou o comando de início não é `npm start`. Confira também se a versão do Node é a 22. |
| `variáveis: faltando X, Y` | Cadastre as variáveis citadas no hPanel da aplicação e reinicie. |
| `variáveis: falhou: …` | Há uma variável com formato inválido: `SMTP_PORT` precisa ser um número e `SITE_URL` uma URL completa. |
| `migrações: … existe=não` em todas as pastas | `dist/drizzle` não foi gerada. O `npm run build` copia `drizzle/` para lá; confira se o build rodou até o fim. |
| `banco: falhou: ENOTFOUND …` / `ECONNREFUSED` / `ETIMEDOUT` | O host ou a porta do `DATABASE_URL` estão errados, ou o banco não aceita conexões dessa aplicação. |
| `banco: falhou: ER_ACCESS_DENIED_ERROR …` | Usuário ou senha do `DATABASE_URL` errados, ou o usuário não tem acesso a esse banco no hPanel. |
| `banco: falhou: ER_BAD_DB_ERROR …` | O nome do banco no `DATABASE_URL` não existe. |
| `migrações: falhou: …` | O banco conectou, mas uma migração falhou (inclusive se o lock de migração não for obtido em 60 s). A mensagem diz qual. |
| `servidor: falhou: …` | O servidor do Astro não subiu: falta `dist/server/entry.mjs` (build incompleto) ou a porta está ocupada. |
| `erro não tratado: …` | Um erro escapou do fluxo normal. A mensagem indica a origem. |

## Dependências

O Dependabot abre PRs semanais para as dependências npm: atualizações de patch e
correções de segurança em qualquer nível. Minor e major sem aviso de segurança
entram por PR manual. Major do `typescript` fica de fora mesmo com aviso. O projeto está fixado no TypeScript 6 porque o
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
