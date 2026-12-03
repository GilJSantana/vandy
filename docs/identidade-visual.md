# Identidade visual

Base: o template de identidade aprovado (arquétipo desafiante) e a home da Fase 1
desenhada no canvas. Arquivos de referência em `docs/design/`.

## Princípios

- **Escuro, técnico e direto.** Fundo preto, superfícies em cinza metálico, laranja âmbar só onde há ação.
- **Regra 60-30-10:** 60% preto, 30% superfícies e aço, 10% laranja.
- **Sem números inventados.** Dado que falta aparece como marcador `[ASSIM]` até ser confirmado.
- **Dois tons de voz:** direto e prático para o lojista; desafiante ("força de venda", "não somos tiradores de pedido") só na área para indústrias.

## Cores (tokens)

| Token | Hex | Uso | Contraste sobre `--cor-fundo` |
| --- | --- | --- | --- |
| `--cor-fundo` | `#0A0A0A` | Fundo da página | — |
| `--cor-superficie` | `#16191F` | Cards, faixas alternadas, campos | — |
| `--cor-borda` | `#252A34` | Bordas e divisores | — |
| `--cor-aco` | `#8D99AE` | Texto secundário, rótulos | 6,9:1 |
| `--cor-texto` | `#FFFFFF` | Texto principal | 19,8:1 |
| `--cor-acao` | `#E89D0C` | Botões, destaques, links | 8,7:1 |
| `--cor-acao-hover` | `#F5AE1B` | Estado hover da ação | — |

Texto sobre o laranja usa `--cor-fundo` (preto). Nunca usar cinzas abaixo de 4,5:1
para texto (o template original usava `zinc-600`, que reprova).

## Tipografia

| Papel | Fonte | Pesos | Uso |
| --- | --- | --- | --- |
| Display | Roboto | 700, 800, 900 | H1, H2, títulos de cards, números de destaque |
| Texto | Inter | 400, 500, 600, 700 | Parágrafos, formulários, navegação |
| Técnica | JetBrains Mono | 400, 700 | Rótulos, botões, chips, marcadores `[ASSIM]` |

Escala de referência (desktop): H1 58px/1.04, H2 44px/1.1, H3 20–26px,
corpo 15–19px/1.5–1.6, rótulos 11–12px com espaçamento de 1–2px.
Em telas pequenas, H1 cai para cerca de 36px.

Fontes hospedadas no próprio site com os pacotes `@fontsource`, com
`font-display: swap`. Nenhuma chamada ao Google Fonts (desempenho, CSP e LGPD).

## Espaçamento e forma

- Container: largura máxima 1200px, 32px de margem lateral.
- Seções: 104px de espaço vertical no desktop; 64px no celular.
- Espaços entre elementos: 10, 14, 18, 20, 24, 32, 44, 56px.
- Raios: botões 10–12px; cards 14–16px; blocos grandes 18–22px; selos 999px.
- Áreas clicáveis com no mínimo 44px de altura.

## Componentes

| Componente | Onde aparece | Notas |
| --- | --- | --- |
| Cabeçalho | Todas as páginas | Logo, navegação, "Já sou cliente" (secundário), "Quero revender" (primário) |
| Botão primário | CTAs | Fundo laranja, texto preto em JetBrains Mono maiúsculo |
| Botão secundário | "Já sou cliente" | Borda `--cor-borda`, texto branco |
| Selo | Topo do hero | Ponto laranja + texto mono em `--cor-aco` |
| Rótulo de seção | Acima dos H2 | `// TEXTO` em mono laranja |
| Card de segmento | Quem atendemos | Ícone de linha, título, descrição, "VER MIX INDICADO →" |
| Card numerado | Por que a Vandy | `01 // ATENDIMENTO` + título + texto |
| Seletor do mix | Monte seu mix | Botões com `aria-pressed`; lista de itens com marca |
| Card de marca | Marcas | Espaço do logo, nome, descrição, link |
| Chip de região | Onde atendemos | Nome da região + prazo |
| Card de prova | Faixa de números | Rótulo mono + número em Roboto |
| Faixa para indústrias | Antes do contato | Borda laranja de 2px, tom desafiante |
| Formulário | Quero revender | Rótulos visíveis, campos de 48px, aceite LGPD obrigatório |

Ícones: traço simples (stroke 2px), `aria-hidden="true"` quando decorativos. Sem emoji.

## Logo

SVG vetorizado no template original: "V" duplo com asa esquerda e "Y" final em
laranja, demais letras em branco. O símbolo ® foi retirado até a confirmação do
registro no INPI.

## Favicon

Derivado de `src/assets/marca/base-limpa.png` (símbolo "V" em 1024×1024), arquivo-fonte de
todos os ícones. Cores: `#000` (fundo), `#FFF` (traço principal) e `#E89D0C` (asa, a
`--cor-acao`).

| Arquivo em `public/` | Tamanho | Uso |
| --- | --- | --- |
| `favicon.ico` | 16×16 e 32×32 | Aba do navegador, favoritos |
| `favicon-32.png` | 32×32 | Aba em navegadores que preferem PNG |
| `apple-touch-icon.png` | 180×180 | Atalho na tela inicial do iOS |
| `icon-192.png`, `icon-512.png` | 192×192, 512×512 | `site.webmanifest` (Android, atalhos) |

Os links ficam no `<head>` de `src/layouts/Base.astro`, com `theme-color` `#0A0A0A`.

**Pendência:** gerar a versão em SVG do favicon (`favicon.svg`, com `rel="icon"
type="image/svg+xml"`), que fica nítida em qualquer tamanho e substitui os PNG pequenos.

## Acessibilidade

- Contraste mínimo 4,5:1 para texto; 3:1 para elementos gráficos.
- Foco visível em todo elemento interativo (contorno laranja de 2px).
- Respeitar `prefers-reduced-motion`: sem animações de entrada quando ativado.
- Conteúdo nunca começa invisível dependendo de JavaScript.
- Botões reais (`<button>`, `<a href>`), nunca `div` clicável.
