# 0003. Catálogo permanece na Mercos, sem integração por API

- **Status:** Aceito
- **Data:** 2026-12-01
- **Decisores:** Gilmar de Jesus Santana, dono da Vandy

## Contexto

O catálogo B2B da Vandy roda na Mercos, onde ficam produtos, fotos, preços,
pedidos e o acesso dos clientes. A seleção de produtos já é administrada lá.

## Decisão

O site não consome a API da Mercos. Ele apresenta a empresa e leva o visitante
à loja por links. Conteúdo das marcas e o "Monte seu mix" são textos curados
em Markdown no repositório.

## Alternativas consideradas

- **Sincronizar o catálogo pela API:** exigiria tokens, homologação na Mercos,
  tratamento de limite de requisições e manutenção, sem ganho para o objetivo da Fase 1.

## Consequências

- Nenhum segredo da Mercos no projeto.
- Produtos novos aparecem só na loja; o site não precisa ser atualizado.
- Se no futuro o site precisar listar produtos, um novo ADR substitui este.
