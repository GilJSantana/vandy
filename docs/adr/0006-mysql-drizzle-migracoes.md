# 0006. MariaDB com Drizzle; migrações na inicialização

- **Status:** Aceito
- **Data:** 2026-12-01
- **Decisores:** Gilmar de Jesus Santana
- **Atualizado em:** 2026-12-01 — o banco da Hostinger é MariaDB 11.8, não MySQL

## Contexto

O plano Hostinger inclui banco MariaDB (versão 11.8.9, conferida no hPanel),
compatível com o protocolo e o SQL do MySQL. O formulário precisa guardar leads e aceites.
O GitHub Actions não deve ter acesso ao banco de produção pela internet.

## Decisão

Usar o MariaDB da Hostinger com Drizzle ORM (consultas tipadas e parametrizadas),
no dialeto `mysql` e com o driver `mysql2`, e Drizzle Kit para migrações versionadas no repositório. As migrações rodam no
comando de inicialização da aplicação, antes do servidor subir.

O banco local (`docker-compose.yml`) usa a mesma imagem e versão: `mariadb:11.8.9`.

Migrações só acrescentam. Remover uma coluna leva duas versões: primeiro o código
deixa de usá-la, depois uma migração a remove.

## Alternativas consideradas

- **Migrações pelo CI:** exigiria liberar acesso remoto ao banco.
- **Prisma:** mais pesado; o Drizzle é mais próximo do SQL.

## Consequências

- O banco não aceita conexões de fora da Hostinger.
- Recursos exclusivos do MySQL (como o tipo `JSON` nativo) não existem igual no
  MariaDB; os testes de integração rodam contra o MariaDB local para pegar essas diferenças.
- Rollback de código é seguro, porque a versão anterior continua compatível com o esquema.
