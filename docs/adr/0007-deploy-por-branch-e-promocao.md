# 0007. Deploy por branch com promoção manual para produção

- **Status:** Aceito
- **Data:** 2026-12-01
- **Decisores:** Gilmar de Jesus Santana

## Contexto

A Hostinger publica automaticamente a cada push na branch que acompanha.
O plano Business aceita até 5 aplicações Node.js.

## Decisão

Duas aplicações na Hostinger: homologação (`hml.vandy.com.br`, branch `main`)
e produção (`vandy.com.br`, branch `producao`). A `producao` é protegida e só
recebe commits pelo workflow `promover.yml`, que roda testes de fumaça em
homologação e exige aprovação manual no ambiente `producao` do GitHub.
Cada promoção cria uma tag de versão.

## Alternativas consideradas

- **Deploy por SSH/FTP pelo Actions:** mais peças e segredos para manter.
- **Uma aplicação só:** sem lugar para validar antes de publicar.

## Consequências

- Rollback é reapontar `producao` para a tag anterior.
- Nada chega à produção sem CI verde e aprovação explícita.
