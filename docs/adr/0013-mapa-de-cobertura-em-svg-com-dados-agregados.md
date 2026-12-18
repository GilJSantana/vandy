# 0013. Mapa de cobertura em SVG próprio, com dados agregados da carteira

- **Status:** Aceito
- **Data:** 2026-12-18
- **Decisores:** Gilmar de Jesus Santana

## Contexto

O plano de melhorias pede um mapa das cidades atendidas na página `/onde-atendemos`. A fonte
é a carteira da Mercos (relatório "Carteira detalhada de clientes"), que traz razão social,
cidade, situação e valores de pedido: dado pessoal e comercial que não pode ir para o
repositório nem para o site. Em 2026-12-03, os 44 clientes ativos estavam todos em SP. A
carteira inteira (ativos, inativos e prospects) somava 89 cidades em 6 UFs, e 16 das 23
cidades com cliente ativo tinham um único cliente.

## Decisão

- O mapa é um SVG desenhado no build a partir da malha municipal do IBGE (qualidade mínima),
  gerada uma vez por `scripts/gerar-malha-sp.mjs` em `src/assets/mapa/sp.json`. A página
  leva só o contorno do estado e os municípios atendidos.
- A planilha é lida por `scripts/agregar-carteira.py`, que grava só dados agregados em
  `src/content/cobertura.yaml`: data, total de clientes ativos e nomes de cidades por UF.
  `*.xlsx` e `*.csv` ficam no `.gitignore`.
- Cidade atendida = cidade com qualquer registro na carteira (decisão do dono em 2026-12-18).
  Cliente ativo = situação "Ativo" na Mercos.
- Cidades aparecem só pelo nome, sem quantidade de clientes, para não identificar a loja
  numa cidade com um único cliente.
- Os números da home (clientes ativos, cidades e data) saem do mesmo arquivo.

## Alternativas consideradas

- **Leaflet com mapa de fundo:** dependência nova, peso no celular e requisições a
  servidores de terceiros com o IP do visitante, o que exigiria mudar a política de
  privacidade.
- **Mapa do Brasil por estado:** com todos os clientes ativos em SP, mostraria um estado só.
- **Planilha no repositório:** expõe dados de clientes.

## Consequências

- A página funciona sem JavaScript (a lista substitui a busca) e não chama nenhum serviço
  externo.
- Atualizar a cobertura é exportar a carteira da Mercos, rodar o script e publicar.
- Cidade da carteira sem par na malha do IBGE derruba o build, em vez de sumir do mapa.
- Clientes fora de SP aparecem só em lista. Se crescerem, será preciso a malha de outros
  estados ou do Brasil.
