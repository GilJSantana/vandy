# 0015. Loja no endereço da Mercos, vandy.meuspedidos.com.br

- **Status:** Aceito
- **Data:** 2026-12-18
- **Decisores:** Gilmar de Jesus Santana

## Contexto

O ADR 0004 previa levar a loja Mercos para o subdomínio `pedidos.vandy.com.br`, o que
dependia de a Mercos ativar a loja nele e emitir o certificado HTTPS. O portal de pedidos
da Vandy já responde, com HTTPS, no endereço da própria Mercos:
`https://vandy.meuspedidos.com.br`.

## Decisão

- `URL_LOJA` (`src/config.ts`) passa a ser `https://vandy.meuspedidos.com.br`. Todos os
  botões e links para a loja ("Já sou cliente", portal de pedidos, catálogo da 404) usam
  esse endereço.
- O subdomínio `pedidos.vandy.com.br` deixa de ser usado pelo site.
- Continua valendo do ADR 0004: sem proxy, iframe nem redirecionamento `/pedidos`; links
  antigos da loja que chegarem a `vandy.com.br` caem na 404, que leva ao catálogo, até haver
  o formato das URLs de produto da Mercos.

## Alternativas consideradas

- **Manter `pedidos.vandy.com.br`:** depende de configuração da Mercos que não está pronta,
  e o endereço da Mercos já funciona.

## Consequências

- A virada de DNS (`docs/roteiro-virada.md`) não depende mais da Mercos ativar um
  subdomínio: só o site institucional muda de endereço.
- O endereço da loja mostra o domínio da Mercos, não o da Vandy. Se um dia a Mercos ativar
  um domínio próprio, basta trocar `URL_LOJA` e escrever um ADR que substitua este.
- O HSTS do site continua sem `includeSubDomains`.
