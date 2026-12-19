# Validação da Vandy antes da publicação

O plano de melhorias termina com uma condição: textos, números, cobertura geográfica,
vínculos comerciais, logos, catálogo e funcionalidades são validados pela Vandy antes de
irem para a produção. Este quadro registra essa validação.

`npm run verificar:validacao` falha enquanto algum item estiver sem nome ou sem data. No
CI, a `main` só mostra o aviso e a `producao` fica bloqueada (como os marcadores e os
indicadores).

## Como preencher

1. A Vandy revisa `https://hml.vandy.com.br`, item por item, seguindo a coluna "O que conferir". A mensagem para pedir a revisão está em `docs/mensagem-aprovacao-hml.md`.
2. Para cada item aprovado, preencha "Aprovado por" com o nome de quem aprovou e "Data" no
   formato `AAAA-MM-DD`. Guarde a aprovação por escrito (e-mail ou mensagem) fora do repositório.
3. O que não for aprovado vira pendência em `docs/pendencias-conteudo.md`, e o item fica em branco.
4. Mudou o conteúdo de um item já aprovado (texto novo, número novo, marca nova)? Apague o
   nome e a data dele e peça a aprovação de novo.

## Itens

<!-- verificar:validacao lê a tabela abaixo; mantenha as colunas e o formato da data. -->

| Item | O que conferir no hml | Aprovado por | Data |
| --- | --- | --- | --- |
| Textos | Home, Quem somos, Marcas, Para indústrias, Contato, segmentos e política de privacidade | | |
| Números | Anos de mercado, clientes ativos, cidades, estados, marcas e categorias, com a data ao lado | | |
| Cobertura geográfica | Cidades e estados do mapa e da tabela de `/onde-atendemos`, conferidos com a carteira | | |
| Vínculos comerciais | Como cada marca aparece (Hammerhead, Vistho, Ciclos 360) e o que o site diz da relação com elas | | |
| Logos | Logo e nome de cada marca, com a autorização de uso | | |
| Catálogo | Categorias e itens do "Monte seu mix" e dos segmentos | | |
| Funcionalidades | Cadastro "Quero revender" (com o e-mail de aviso), "Já sou cliente", "Monte seu mix" e o mapa | | |
