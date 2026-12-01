# 0006. MySQL com Drizzle; migrações na inicialização

- **Status:** Aceito
- **Data:** 2026-12-01
- **Decisores:** Gilmar de Jesus Santana

## Contexto

O plano Hostinger inclui MySQL. O formulário precisa guardar leads e aceites.
O GitHub Actions não deve ter acesso ao banco de produção pela internet.

## Decisão

Usar o MySQL da Hostinger com Drizzle ORM (consultas tipadas e parametrizadas)
e Drizzle Kit para migrações versionadas no repositório. As migrações rodam no
comando de inicialização da aplicação, antes do servidor subir.

Migrações só acrescentam. Remover uma coluna leva duas versões: primeiro o código
deixa de usá-la, depois uma migração a remove.

## Alternativas consideradas

- **Migrações pelo CI:** exigiria liberar acesso remoto ao MySQL.
- **Prisma:** mais pesado; o Drizzle é mais próximo do SQL.

## Consequências

- O banco não aceita conexões de fora da Hostinger.
- Rollback de código é seguro, porque a versão anterior continua compatível com o esquema.
