# Execução por etapas

Situação de cada item da seção 15 (etapas) e da seção 16 (materiais) do plano de melhorias,
em 2026-12-18. Cada item está em um de três estados:

- **feito**: tem o arquivo ou o teste que comprova;
- **dono**: depende de resposta da Vandy, com a pergunta em `docs/pendencias-conteudo.md`;
- **publicação**: conferido a cada publicação (seção "Antes de publicar", abaixo).

Atualize este quadro quando uma pendência for respondida ou um item mudar de estado.

## Etapa 1: conteúdo e estrutura

| Item | Estado | Onde |
| --- | --- | --- |
| Revisar textos da home | feito | `src/content/home.yaml` |
| Reescrever "Quem somos" | feito; história e marcos com o dono | `src/content/paginas/quem-somos.md`; pendência "História em Quem somos" |
| Organizar páginas e cartões de marcas | feito | `/marcas`, `src/content/marcas/`; `publicacao.spec.ts` |
| Padrão do cartão Vistho no cartão Ciclos 360 | feito | `src/content/marcas/ciclos-360.md`, `logoFundoEscuro` |
| Confirmar a relação comercial da Ciclos 360 | dono | pendência "Relação comercial com a Ciclos 360"; até lá o site não diz que a Vandy a representa |
| Revisar os segmentos atendidos | feito; texto próprio de cada segmento com o dono | `/segmentos/*`, segmentos da carteira em `/para-industrias`; pendência "Texto próprio de cada página de segmento" |
| Preservar "Monte seu mix", "Quero revender" e "Já sou cliente" | feito | `mix.spec.ts`, `formulario.spec.ts`, `publicacao.spec.ts` (em todas as páginas) |

## Etapa 2: base de clientes e indicadores

| Item | Estado | Onde |
| --- | --- | --- |
| Receber a planilha da carteira | feito | carteira da Mercos de 2026-12-03; a planilha não entra no repositório |
| Anonimizar identificadores | feito | `scripts/agregar-carteira.py` lê a planilha e grava só totais em `src/content/cobertura.yaml` |
| Validar status, cidade, UF e data da última compra | feito em parte | o script recusa planilha fora do formato e agrupa por cidade e UF; a data da última compra não é usada, porque a regra aprovada é a situação "Ativo" |
| Aprovar a definição de cliente ativo | feito | situação "Ativo" na Mercos; `docs/indicadores.md` |
| Calcular clientes, cidades e estados | feito | `cobertura.yaml`: 44 clientes ativos, 89 cidades, 6 estados |
| Conferir os números antes da publicação | dono | pendência "Responsável pelos indicadores"; `npm run verificar:indicadores` bloqueia a `producao` com dados de mais de 3 meses |

## Etapa 3: mapa interativo

| Item | Estado | Onde |
| --- | --- | --- |
| Dados agregados por UF e município | feito | `cobertura.yaml`; ADR 0013 |
| Integrar a base ao mapa | feito | `/onde-atendemos`, malha em `src/assets/mapa/sp.json` |
| Filtros e busca | feito | filtro por região e busca de cidade; `onde-atendemos.spec.ts` |
| Legenda e alternativa textual | feito | legenda, lista de cidades e tabela por estado |
| Privacidade e experiência no celular | feito | sem contagem por cidade; e2e no projeto `celular` (Pixel 7) |

## Etapa 4: testes e publicação

| Item | Estado | Onde |
| --- | --- | --- |
| Formulários e chamadas para ação | feito | `formulario.spec.ts`, `contato.spec.ts`, `publicacao.spec.ts` |
| Acesso à força de vendas (portal) | feito | "Já sou cliente" aponta para `URL_LOJA` em todas as páginas (`publicacao.spec.ts`) |
| Logos, links e descrições das marcas | feito; logos oficiais com o dono | `publicacao.spec.ts` (todo link interno e toda âncora; cartões de marca); pendências de logos e autorização |
| Consistência visual dos cartões | publicação | conferência visual no hml |
| Métricas e data de atualização | feito | `empresa.spec.ts`; `npm run verificar:indicadores` |
| Responsividade, acessibilidade e desempenho | feito | `acessibilidade.spec.ts` (axe), `teclado.spec.ts`, `seguranca-desempenho.spec.ts` (teto de peso), desktop e celular |
| Revisar SEO | feito | `seo.spec.ts` (título, descrição, canônica, sitemap, Open Graph) |
| Publicar após aprovação da Vandy | dono | `docs/validacao-vandy.md`; `npm run verificar:validacao` bloqueia a `producao` sem a aprovação |

## Materiais (seção 16)

O pedido dos materiais que faltam está pronto em `docs/mensagem-materiais.md`; as perguntas
são as mesmas de `docs/pendencias-conteudo.md`.

| Material | Estado | Quando chegar |
| --- | --- | --- |
| 1. Planilha da carteira | feito (2026-12-03) | A cada trimestre: exportar da Mercos e rodar `scripts/agregar-carteira.py` (`docs/indicadores.md`). A planilha não entra no repositório. |
| 2. Regra de cliente ativo | em uso (situação "Ativo"); confirmação da Vandy com o dono | Confirmada: registrar a data em `docs/indicadores.md`. Outra regra: mudar o script e regerar `cobertura.yaml`. |
| 3. Relação comercial da Ciclos 360 | dono | `relacaoConfirmada: true` em `src/content/marcas/ciclos-360.md` e o texto da marca ajustado à resposta (`src/conteudo-marcas.test.ts` deixa de restringir). |
| 4. Logos e materiais oficiais | Ciclos 360 feito; Hammerhead e Vistho provisórios, com o dono | Logos em `src/assets/marcas/`; com a versão para fundo escuro, `logoFundoEscuro: true` na marca (a inversão de cor sai). Autorização guardada fora do repositório. |
| 5. Catálogo para o "Monte seu mix" | feito em parte; catálogo atualizado e itens Vistho com o dono | Itens em `src/content/segmentos/*.md` (`nome`, `marca`, `categoria`); categoria nova em `geral.yaml` (`categoriasMix`). O indicador de categorias se atualiza sozinho. |
| 6. Tecnologia do portal | tecnologia feita (Astro na Hostinger, loja na Mercos; ADR 0002, 0003, 0004); acessos e responsável pela publicação com o dono | Registrar quem tem acesso ao hPanel e ao domínio e quem autoriza a publicação, sem senhas, em `docs/validacao-vandy.md`. |
| 7. Estados e regiões atendidos | feito, pela carteira | Conferência da Vandy no item "Cobertura geográfica" de `docs/validacao-vandy.md`. |
| 8. Histórico institucional | ano de fundação (2015) feito; fundador e marcos com o dono | Texto em `src/content/paginas/quem-somos.md`, sem datas ou números que a Vandy não confirmou. |

## Antes de publicar

No hml, antes de pedir a aprovação da Vandy, e na `producao`, logo depois de promover:

1. `npm run conferir:publicacao -- https://hml.vandy.com.br` (ou `https://vandy.com.br`).
   Confere as páginas do sitemap, a canônica de cada uma, os cabeçalhos de segurança, a
   imagem de compartilhamento, o `robots.txt`, o `/llms.txt` e a 404. Não envia nada pelo
   formulário.
2. Um cadastro de teste pelo formulário, conferindo o e-mail de aviso (e apagando o lead).
3. Conferência visual dos cartões de marca e do mapa no celular.
4. Para a `producao`: `npm run verificar:marcadores`, `npm run verificar:indicadores` e
   `npm run verificar:validacao` sem pendências (o CI da `producao` bloqueia se houver).
   A validação é feita pela Vandy no hml e registrada em `docs/validacao-vandy.md`.

## Critérios de aceite (seção 17)

O portal está pronto para publicar quando todos os critérios abaixo estão "feito". Os
verificados por teste ou verificador quebram o CI se regredirem.

| Critério | Estado | Como é comprovado |
| --- | --- | --- |
| Layout atual e recursos comerciais essenciais preservados | feito | `publicacao.spec.ts` ("Já sou cliente" e "Quero revender" em todas as páginas, links e âncoras), `mix.spec.ts` |
| Vandy apresentada de forma institucional e fiel ao modelo de negócio | dono | textos em `src/content/`; aprovação do hml (pendência "Aprovação das páginas da Fase 1") |
| Marcas com logos e descrições autorizados | dono | `publicacao.spec.ts` confere logo, texto alternativo e resumo; autorização e logos oficiais nas pendências de marcas |
| Cartão Ciclos 360 no padrão do Vistho, com o logo original | feito | mesmo componente dos outros cartões (`/marcas`); logo oficial sem inversão (`logoFundoEscuro: true`) |
| Ciclos 360 sem fabricação não comprovada atribuída ao Grupo Mizza | feito | `relacaoConfirmada: false` em `marcas/ciclos-360.md`; `src/conteudo-marcas.test.ts` falha se o texto disser que a Vandy representa a marca ou falar de fabricação |
| Indicadores com critérios aprovados e data de atualização | feito | `docs/indicadores.md`; `empresa.spec.ts`; `npm run verificar:indicadores` bloqueia a `producao` com dados vencidos |
| Mapa só com estados e cidades comprovados pela carteira | feito | dados de `cobertura.yaml` (ADR 0013); `onde-atendemos.spec.ts` |
| Nenhum dado individual ou confidencial de cliente exposto | feito | só totais em `cobertura.yaml`; `npm run verificar:dados-pessoais` varre o site gerado e bloqueia o CI em qualquer branch |
| Fluxos de novos lojistas, clientes atuais e "Monte seu mix" funcionando | feito | `formulario.spec.ts`, `contato.spec.ts`, `mix.spec.ts`, `publicacao.spec.ts`; integração em `tests/integracao/` |
| Testado em celular, com acessibilidade, desempenho e segurança | feito | e2e nos projetos `desktop` e `celular`: `acessibilidade.spec.ts`, `teclado.spec.ts`, `seguranca-desempenho.spec.ts` |

Quando a relação com a Ciclos 360 for confirmada: troque para `relacaoConfirmada: true`
(ou apague a linha), ajuste o texto e marque a pendência em `docs/pendencias-conteudo.md`.
