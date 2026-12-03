# Pendências de conteúdo

O que falta para publicar a Fase 1, página por página, e a pergunta exata para o dono da
Vandy. No site, cada item aparece como marcador `[ASSIM]` em `src/content/`.
`npm run verificar:marcadores` lista os marcadores que ainda estão abertos e bloqueia o CI da `producao`.

Quando a resposta chegar: troque o marcador no arquivo indicado, marque o item aqui e rode
`npm run verificar:marcadores`.

## Várias páginas

| | Arquivo e marcador | Pergunta para o dono |
| --- | --- | --- |
| [ ] | `home.yaml` (contato e formulário) `[NÚMERO]`, `[E-MAIL COMERCIAL]` | Qual número de WhatsApp e qual e-mail comercial podemos publicar no site? |
| [ ] | `home.yaml` (provas), `paginas/quem-somos.md` `[Nº]` (3 vezes em cada) | Há quantos anos a Vandy está no mercado, quantos clientes ativos ela tem hoje e quantas cidades atende? Os números precisam poder ser comprovados. |
| [ ] | `segmentos/loja.md`, `segmentos/academia.md`, `marcas/vistho.md` `[LINHA VISTHO]`, `[DESCRIÇÃO DA LINHA VISTHO]` | O que é a linha Vistho, em uma frase, e quais produtos dela entram no mix de lojas e de academias? |

## Home (`/`)

| | Arquivo e marcador | Pergunta para o dono |
| --- | --- | --- |
| [ ] | `home.yaml` (por que a Vandy) `[R$ VALOR]`, `[CONDIÇÃO]` | Qual é o pedido mínimo, quais são as condições de pagamento e como funciona o frete? |
| [ ] | `home.yaml` (onde atendemos) `[PRAZO]` (7 regiões) | Qual é o prazo de entrega, em dias úteis, para cada região: Grande São Paulo, Campinas, Ribeirão Preto, Sorocaba, Vale do Paraíba, Baixada Santista e São José do Rio Preto? |
| [ ] | `home.yaml` (provas) `[DEPOIMENTO REAL DE UM CLIENTE, COM AUTORIZAÇÃO]`, `[NOME]`, `[EMPRESA]`, `[CIDADE]` | Algum cliente aceita dar um depoimento de uma ou duas frases, com nome, empresa e cidade, e autorizar por escrito o uso no site? |
| [ ] | `home.yaml` (para indústrias) `[PRAZO REAL]` | Em quanto tempo a Vandy responde a uma indústria que pede representação? |

## Quem somos (`/quem-somos`)

| | Arquivo e marcador | Pergunta para o dono |
| --- | --- | --- |
| [ ] | `paginas/quem-somos.md` `[APRESENTAÇÃO DA VANDY EM DUAS OU TRÊS FRASES]` | Como você apresentaria a Vandy em duas ou três frases para um lojista que nunca ouviu falar dela? |
| [ ] | `paginas/quem-somos.md` `[HISTÓRIA DA VANDY, ANO DE FUNDAÇÃO, QUEM FUNDOU E COMO COMEÇOU]` | Em que ano a Vandy começou, quem fundou e como foi o começo? O que você aceita publicar sobre isso? |

## Marcas (`/marcas`)

| | Arquivo e marcador | Pergunta para o dono |
| --- | --- | --- |
| [ ] | `marcas/hammerhead.md` `[LOGO HAMMERHEAD]`, `marcas/vistho.md` `[LOGO VISTHO]` | Você pode enviar os logos oficiais da Hammerhead e da Vistho (SVG ou PNG em alta), com a autorização e as regras de uso de cada marca? |
| [ ] | `marcas/hammerhead.md` `[LINHAS HAMMERHEAD QUE A VANDY REPRESENTA E REGRA DE USO DA MARCA]` | Quais linhas da Hammerhead a Vandy representa e o que a marca exige quando aparece no site de um representante? |
| [ ] | `marcas/vistho.md` `[LINHAS VISTHO QUE A VANDY REPRESENTA E REGRA DE USO DA MARCA]` | Quais linhas da Vistho a Vandy representa e o que a marca exige quando aparece no site de um representante? |

## Segmentos (`/segmentos/<id>`)

Uma pergunta por segmento. A resposta vira o texto da página, acima do mix sugerido.

| | Arquivo e marcador | Pergunta para o dono |
| --- | --- | --- |
| [ ] | `segmentos/escola.md` `[COMO A VANDY ATENDE ESCOLAS DE NATAÇÃO]` | Como a Vandy atende uma escola de natação: o que mais gira, como é a reposição por turma e o que a escola ganha comprando com vocês? |
| [ ] | `segmentos/loja.md` `[COMO A VANDY ATENDE LOJAS DE ARTIGOS ESPORTIVOS]` | Como a Vandy atende uma loja de artigos esportivos: o que gira no balcão, como é a reposição e o que a loja ganha comprando com vocês? |
| [ ] | `segmentos/academia.md` `[COMO A VANDY ATENDE ACADEMIAS E ESTÚDIOS]` | Como a Vandy atende uma academia ou estúdio: o que vende na recepção e nas aulas na piscina, e como é a reposição? |
| [ ] | `segmentos/clube.md` `[COMO A VANDY ATENDE CLUBES E ASSESSORIAS DE TRIATHLON]` | Como a Vandy atende um clube ou assessoria de triathlon: compras para equipe, equipamento de prova e como é a reposição? |

## Política de privacidade (`/politica-de-privacidade`)

Depois de preenchida, a política passa por revisão jurídica antes da produção. Mudança de texto
exige nova `versao` no frontmatter.

| | Arquivo e marcador | Pergunta para o dono |
| --- | --- | --- |
| [ ] | `politica.md` `[RAZÃO SOCIAL]`, `[CNPJ DA VANDY]`, `[ENDEREÇO]` | Qual é a razão social, o CNPJ e o endereço da sede da Vandy, como estão no cartão CNPJ? |
| [ ] | `politica.md` `[E-MAIL DE PRIVACIDADE]` (2 vezes) | Qual e-mail vai receber os pedidos de acesso, correção ou exclusão de dados, e quem vai responder? |
| [ ] | `politica.md` `[PRAZO DE RESPOSTA]` | Em quantos dias a Vandy se compromete a responder um pedido sobre dados pessoais? |
| [ ] | `politica.md` `[PRAZO DE GUARDA PARA CLIENTES]` | Por quanto tempo a Vandy guarda os dados de quem vira cliente (contabilidade, notas, histórico de pedidos)? |
| [ ] | `politica.md` `[CONFIRMAR SE O SITE USARÁ COOKIES OU FERRAMENTAS DE MEDIÇÃO, COMO AS DO GOOGLE ADS]` | O site vai usar Google Ads, Google Analytics ou outra ferramenta de medição? Se sim, quais? |
| [ ] | (sem marcador) | Quem faz a revisão jurídica da política, e até quando? |

## Fora do site

| | Pendência | Pergunta para o dono |
| --- | --- | --- |
| [ ] | Formato das URLs do catálogo na Mercos (redirecionamento de links antigos, `docs/backlog.md`) | Você pode pedir à Mercos o formato das URLs de produto e de categoria da loja (por exemplo, como fica o endereço de um óculos) e se ele continua igual em `pedidos.vandy.com.br`? |
| [ ] | Marca Vandy no INPI, para usar o ® | A marca Vandy está registrada no INPI? Se sim, qual é o número do registro? |
| [ ] | Aprovação das páginas da Fase 1 (critério de pronto do Sprint 3) | Você pode revisar `hml.vandy.com.br` e aprovar, página por página, ou mandar o que precisa mudar? |
