# Como contribuir

## Fluxo

1. Uma issue por tarefa, com o critério de pronto.
2. Branch curta a partir da `main`: `feat/`, `fix/`, `docs/`, `chore/` + nome curto
   (ex.: `feat/formulario-revenda`).
3. Commits em Conventional Commits, em português:
   `feat: adiciona validação de CNPJ`, `fix: corrige contraste do rodapé`.
4. Pull request para a `main` usando o modelo do repositório. Nunca push direto na `main`
   ou na `producao`: o hook `pre-push` bloqueia.
5. CI verde e revisão do diff antes do merge.
6. A Hostinger publica a `main` em homologação. Promoção para produção pelo `promover.yml`.

## Definição de pronto

- [ ] `npm run check` e `npm test` passando
- [ ] Testes novos para regra nova (caso de uso testado com adaptador em memória)
- [ ] Sem segredo, dado pessoal ou número inventado no diff
- [ ] Acessível: navegação por teclado, foco visível, contraste conferido
- [ ] Textos em `src/content/`, não dentro de componentes
- [ ] ADR criado se a decisão mudou estrutura, stack, dados ou segurança
- [ ] Conferido em homologação no celular e no desktop

## Versões

Cada promoção para produção ganha uma tag semântica (`v0.1.0`, `v0.2.0`...).
