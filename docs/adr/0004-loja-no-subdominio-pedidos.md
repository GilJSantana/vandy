# 0004. Loja em pedidos.vandy.com.br, sem redirecionamento /pedidos

- **Status:** Substituído por ADR 0015
- **Data:** 2026-12-01
- **Decisores:** Gilmar de Jesus Santana

## Contexto

Hoje a loja Mercos responde em `vandy.com.br`. O site institucional precisa desse
domínio. Servir a loja em um caminho (`vandy.com.br/pedidos`) exigiria um proxy
reverso para a Mercos, que quebra links, sessões e não tem suporte da plataforma.

## Decisão

A loja passa para o subdomínio `pedidos.vandy.com.br` (já criado no DNS da
Hostinger). Os botões do site apontam direto para ele, pela constante `URL_LOJA`.
Não haverá redirecionamento `/pedidos`.

Links antigos da loja que chegarem a `vandy.com.br` depois da virada: caminhos
conhecidos da Mercos redirecionam para o mesmo caminho no subdomínio; o resto
cai numa página 404 que leva ao catálogo.

## Alternativas consideradas

- **Proxy reverso em `/pedidos`:** frágil e sem suporte.
- **Iframe:** normalmente bloqueado pela plataforma e ruim para o usuário.
- **Redirecionamento `/pedidos`:** um salto a mais sem necessidade para os botões do site.

## Consequências

- A troca de DNS acontece num único dia (ver `docs/roteiro-virada.md`).
- Depende da Mercos ativar a loja no subdomínio e emitir o certificado HTTPS.
- O formato das URLs de produto da Mercos define as regras de redirecionamento.
