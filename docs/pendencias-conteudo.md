# Pendências de conteúdo

O que falta para publicar a Fase 1 e a pergunta exata para o dono da Vandy. Dado que falta
no site aparece como marcador `[ASSIM]` em `src/content/`. `npm run verificar:marcadores`
lista os marcadores abertos e bloqueia o CI da `producao`.

Quando a resposta chegar: troque o marcador no arquivo indicado, marque o item aqui e rode
`npm run verificar:marcadores`.

## No site, com marcador

Nenhum marcador aberto. Os da política de privacidade (razão social, CNPJ, endereço, e-mail
de privacidade, prazos e cookies) foram preenchidos em 2026-12-18 a partir do aviso de
privacidade enviado pela Vandy (versão `2026-12-18` de `politica.md`).

| | Pendência da política | Pergunta para o dono |
| --- | --- | --- |
| [ ] | E-mails de novidades (RD Station), que ficaram fora da política | A Vandy envia ou vai enviar e-mails de novidades e catálogos por RD Station ou outra ferramenta? Se sim, o site precisa de uma opção própria de assinatura, separada do cadastro, antes de a política citar esse uso. |
| [ ] | Compartilhamento com as marcas representadas (novo na versão `2026-12-18`) | Em que casos a Vandy passa dados de um lojista para a marca (cotação, pedido, cadastro na marca)? Confirme para a revisão jurídica. |

A política passa por revisão jurídica antes da produção (pendência em "Fora do site").
Mudança de texto exige nova `versao` no frontmatter.

## Marcas: logos e autorização

Os logos da Hammerhead e da Vistho em `src/assets/marcas/` são provisórios: PNG preto sobre branco, sem transparência,
só com as margens brancas aparadas. A cor é invertida por CSS para o fundo escuro
(`src/components/LogoMarca.astro`); com os vetores oficiais para fundo escuro, a inversão sai. O logo da Ciclos 360 é o oficial
para fundo escuro e já entra sem inversão (`logoFundoEscuro: true`).

| | Pendência | Pergunta para o dono |
| --- | --- | --- |
| [ ] | Logos vetoriais (SVG ou PDF) da Hammerhead e da Vistho, com a versão para fundo escuro | Você pode pedir à Hammerhead e à Vistho os logos oficiais em vetor (SVG ou PDF), incluindo a versão para fundo escuro, e o manual de uso da marca? |
| [ ] | Relação comercial com a Ciclos 360 | A Vandy representa diretamente o Grupo Mizza / Ciclos 360, compra por meio de um distribuidor ou trabalha em outro modelo? Até a resposta, o site não diz que a Vandy é representante da Ciclos 360 (`relacaoConfirmada: false` em `marcas/ciclos-360.md`, conferido por `src/conteudo-marcas.test.ts`). |
| [ ] | Autorização de uso das marcas no site | A Hammerhead, a Vistho e a Ciclos 360 autorizam, por escrito (e-mail serve), o uso do logo e do nome no site da Vandy como representante? Há alguma regra (tamanho, cor, texto obrigatório)? |

## Dados confirmados

Preenchidos em `src/content/geral.yaml` (`empresa` e `contato`). Clientes ativos, cidades
atendidas e a data que aparece ao lado dos números vêm de `src/content/cobertura.yaml`,
gerado da carteira da Mercos (ADR 0013). Os anos de mercado são calculados no
build a partir de `desde` (só anos completos), então mudam sozinhos na primeira publicação
de cada ano.

| | Dado | Quando revisar |
| --- | --- | --- |
| [x] | Início (2015), clientes ativos (44), cidades (89) e estados (6) na carteira, carteira de 2026-12-03 | A cada trimestre, ou antes de campanha: siga a revisão trimestral de `docs/indicadores.md`. A planilha não entra no repositório. |
| [x] | WhatsApp comercial e e-mail `representacoes@vandy.com.br` | Quando o número ou o e-mail mudar. |
| [x] | Descrição da Vistho Meias (`marcas/vistho.md`), confirmada em 2026-12-03 | Quando a Vandy mudar as linhas Vistho que representa. |

## Retirado do site até haver o dado

Estes trechos saíram em 2026-12-03 para o site não publicar `[ASSIM]`. Onde fazia falta, o
texto aponta para o portal de pedidos (`URL_LOJA`) ou para o cadastro "Quero revender".
Cada um volta quando o dono responder.

| | O que saiu | Pergunta para o dono |
| --- | --- | --- |
| [ ] | Depoimento de cliente na home (a seção de números voltou sem ele) | Algum cliente aceita dar um depoimento de uma ou duas frases, com nome, empresa e cidade, e autorizar por escrito o uso no site? |
| [ ] | Pedido mínimo e condições de pagamento (card "Condições" da home) | Qual é o pedido mínimo, quais são as condições de pagamento e como funciona o frete? |
| [ ] | Prazo de entrega por região (Onde atendemos) | Qual é o prazo de entrega, em dias úteis, para cada região: Grande São Paulo, Campinas, Ribeirão Preto, Sorocaba, Vale do Paraíba, Baixada Santista e São José do Rio Preto? |
| [ ] | Responsável pelos indicadores (`docs/indicadores.md`) | Quem na Vandy fica responsável por exportar a carteira da Mercos a cada trimestre e conferir os números antes de publicar? |
| [ ] | Prazo de resposta para indústrias | Em quanto tempo a Vandy responde a uma indústria que pede representação? |
| [ ] | Modelo de representação (página Para indústrias) | Como funciona o contrato com uma indústria: há exclusividade por região, como é a remuneração (comissão sobre venda faturada?) e há prazo mínimo? O que pode ser dito no site? |
| [ ] | História em Quem somos (apresentação, missão, visão e valores já publicados; ano de fundação 2015 confirmado) | Quem fundou a Vandy e como foi o começo? Há algum marco que possa ser divulgado? |
| [ ] | Segmentos novos sugeridos no plano (seção 7) | Além de lojas de artigos esportivos, escolas de natação, academias e clubes de triathlon, a Vandy atende (ou quer atender) lojas especializadas em natação, lojas de triathlon e corrida, lojas de meias e acessórios, lojas de mochilas e e-commerces? Quais desses entram no site, e com quais marcas e produtos? |
| [ ] | Texto próprio de cada página de segmento | Como a Vandy atende cada segmento (escola de natação, loja, academia, clube de triathlon): o que mais gira, como é a reposição e o que o cliente ganha comprando com vocês? |
| [x] | Itens Vistho Meias nos mixes: "Meias esportivas" entrou nos quatro segmentos (decidido em 2026-12-21) | Trocar pelos modelos quando chegar o catálogo da Vistho (pendência "Catálogo atualizado por marca e categoria"). |
| [ ] | Linhas Hammerhead representadas (página Marcas) | Quais linhas da Hammerhead a Vandy representa? |

## Fora do site

| | Pendência | Pergunta para o dono |
| --- | --- | --- |
| [ ] | Catálogo atualizado por marca e categoria (Monte seu mix e segmentos) | Você pode mandar o catálogo atual de cada marca (Hammerhead, Vistho e Ciclos 360), com as categorias e os produtos que a Vandy oferece hoje? Planilha ou PDF da Mercos serve. |
| [ ] | Regra de cliente ativo (`docs/indicadores.md`) | O site conta como cliente ativo quem tem a situação "Ativo" na Mercos (hoje, 44). Essa regra está certa, ou a Vandy prefere outra (por exemplo, quem comprou nos últimos 12 meses)? |
| [ ] | Acessos e responsável pela publicação | Quem na Vandy tem acesso ao painel da Hostinger e ao registro do domínio vandy.com.br, e quem autoriza cada publicação do site? (Só os nomes; senhas nunca por mensagem.) |
| [ ] | Formato das URLs do catálogo na Mercos (redirecionamento de links antigos, `docs/backlog.md`) | Você pode pedir à Mercos o formato das URLs de produto e de categoria da loja (por exemplo, como fica o endereço de um óculos) e se ele é o mesmo em `vandy.meuspedidos.com.br`? |
| [ ] | Marca Vandy no INPI, para usar o ® | A marca Vandy está registrada no INPI? Se sim, qual é o número do registro? |
| [ ] | Revisão jurídica da política de privacidade | Quem faz a revisão jurídica da política, e até quando? |
| [ ] | Aprovação das páginas da Fase 1 (critério de pronto do Sprint 3), registrada item por item em `docs/validacao-vandy.md` | Você pode revisar `hml.vandy.com.br` e aprovar, item por item (textos, números, cobertura, vínculos com as marcas, logos, catálogo e funcionalidades), ou mandar o que precisa mudar? |

## Dados estruturados (JSON-LD)

O JSON-LD da home (`src/seo.ts`, `dadosEstruturados`) sai sem `sameAs`: a Vandy não tem
perfis oficiais em redes sociais (confirmado em 2026-12-21). O apontamento do analisador da
Hostinger sobre `sameAs` é, portanto, esperado.

| | Item | Quando rever |
| --- | --- | --- |
| [x] | `sameAs` em `dadosEstruturados`: sem perfis oficiais, confirmado em 2026-12-21 | Quando a Vandy criar um perfil oficial (Instagram, LinkedIn, Facebook, Google Meu Negócio): incluir o endereço. |
