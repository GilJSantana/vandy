# Indicadores do site

Regra, fonte e revisão de cada número publicado (plano de melhorias, seção 10). Os números
aparecem na home (seção "A Vandy em números"), em `/onde-atendemos` e em `/para-industrias`,
sempre com a data dos dados ao lado.

## Regras

| Indicador | Regra | Fonte | Valor em 2026-12-03 |
| --- | --- | --- | --- |
| Anos completos de mercado | Anos-calendário inteiros depois do ano de início | `geral.yaml` (`empresa.desde`), calculado no build (`src/dominio/empresa.ts`) | 10 (desde 2015) |
| Clientes ativos | Clientes com situação "Ativo" na Mercos | Carteira da Mercos → `cobertura.yaml` (`clientesAtivos`) | 44 |
| Cidades na carteira | Cidades com qualquer registro na carteira: ativo, inativo ou prospect (decisão do dono em 2026-12-18) | Carteira da Mercos → `cobertura.yaml` (`cidades`) | 89 |
| Estados na carteira | UFs com qualquer registro na carteira, mesma regra das cidades | Carteira da Mercos → `cobertura.yaml` (`cidades`) | 6 |
| Marcas no portfólio | Marcas publicadas em `/marcas`, incluída a Ciclos 360 (decisão do dono em 2026-12-18; rótulo neutro até a relação comercial ser confirmada) | `src/content/marcas/` | 3 |
| Categorias de produtos | Categorias com pelo menos um item em algum mix do Monte seu mix | `src/content/segmentos/` (`categoria` de cada item) | 3 |

Cidades e estados contam a carteira inteira, e clientes ativos contam só a situação "Ativo".
Por isso os rótulos dizem "na carteira" para cidades e estados.

## O que não se publica

- Número de clientes por cidade ou por estado: com 1 a 3 registros, identificaria a loja
  (ADR 0013).
- Nomes, documentos, endereços ou contatos de clientes.
- Faturamento, margens, valores de pedido ou qualquer informação comercial sem aprovação
  expressa do dono.

## Revisão trimestral

- **Responsável:** a definir com o dono (`docs/pendencias-conteudo.md`).
- **Frequência:** a cada trimestre, ou antes de uma campanha.
- **Aviso automático:** `npm run verificar:indicadores` falha quando `atualizadoEm` passa de
  92 dias. No CI, isso só avisa na `main` e bloqueia a `producao`.

Passo a passo:

1. Na Mercos, exporte o relatório "Carteira detalhada de clientes" com todas as situações
   (ativos, inativos recentes, inativos antigos e prospects), em .xlsx.
2. Rode `python3 scripts/agregar-carteira.py <arquivo.xlsx>` e depois
   `npx prettier --write src/content/cobertura.yaml`.
3. Confira o resumo que o script imprime (clientes ativos, cidades, UFs, segmentos e data) e
   compare com o trimestre anterior. Mudança grande merece uma conversa com o dono antes de
   publicar.
4. Rode `npm run build`. Uma cidade sem par na malha do IBGE derruba o build e precisa ter a
   grafia corrigida na Mercos.
5. Apague a planilha da máquina. Ela nunca entra no repositório (`*.xlsx` no `.gitignore`).

Marcas e categorias mudam junto com o conteúdo de `src/content/marcas/` e
`src/content/segmentos/`, sem passo extra.
