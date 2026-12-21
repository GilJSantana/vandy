# Segurança

## Como reportar

Encontrou uma vulnerabilidade? Não abra issue pública. Escreva para o responsável
técnico pelo canal privado combinado com a Vandy, com passos para reproduzir.

## Medidas adotadas

| Frente | Medida |
| --- | --- |
| Formulário | `Origin`, limite por IP, campo-isca, Turnstile, Zod, tamanho máximo do corpo (ADR 0010) |
| Banco | Consultas parametrizadas (Drizzle); usuário da aplicação só com `INSERT`, `SELECT` e `DELETE` nas próprias tabelas |
| Segredos | Só em variáveis do hPanel e no `.env` local; secret scanning, push protection e verificação no pre-commit |
| Transporte | HTTPS obrigatório com HSTS em `vandy.com.br` (a loja em `vandy.meuspedidos.com.br` é da Mercos) |
| Cabeçalhos | CSP restrita (próprio domínio, Google Fonts, Turnstile), `X-Content-Type-Options`, `Referrer-Policy`, `frame-ancestors 'none'` |
| Redirecionamentos | Destino fixo na configuração; nunca a partir da URL |
| Dependências | Lockfile, Dependabot, `npm audit`, CodeQL |
| Deploy | Produção só a partir da branch protegida `producao`, com aprovação manual |
| Contas | Dois fatores no GitHub, no hPanel e na Mercos |
| Backups | Dump diário do MariaDB além do backup da Hostinger; restauração testada mensalmente |
| Logs | Sem dados pessoais; erros com o ID do lead |

## Avisos de dependências em aberto

Revisado em 21/12/2026. Próxima revisão: 21/01/2027.

| Aviso | Pacote | Por que está aberto | Por que não afeta o site |
| --- | --- | --- | --- |
| GHSA-4x64-245j-54h4, GHSA-2xp8-p559-r942, GHSA-9j36-46c5-8qff (moderados) | `css-what` 7.0.0, via `astro` → `svgo` | A correção (8.1.0) muda a versão principal, e o `svgo` 4.1.0 ainda pede a 7 | O `svgo` só otimiza SVG durante o build; o site não tem arquivo SVG nem lê seletor CSS vindo de visitante |

O `package.json` força o `drizzle-kit` a usar o `esbuild` do projeto (`overrides`), porque as cópias
antigas que ele traz têm o aviso GHSA-67mh-4wv8-2f99. Remova quando o `drizzle-kit` atualizar o `esbuild`.

## LGPD

- Política de privacidade publicada antes do primeiro formulário, com finalidade,
  prazo de guarda (12 meses), transferência internacional (backups nos EUA) e canal de exclusão.
- Aceite obrigatório, gravado com a versão da política.
- CNPJ opcional no primeiro contato.
- Rotina diária apaga leads não convertidos após 12 meses (ADR 0009).
