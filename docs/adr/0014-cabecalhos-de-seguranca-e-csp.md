# 0014. Cabeçalhos de segurança no processo e CSP com hashes do build

- **Status:** Aceito
- **Data:** 2026-12-18
- **Decisores:** Gilmar de Jesus Santana

## Contexto

O hml respondia só com `Content-Security-Policy: upgrade-insecure-requests`, posto pela
CDN da Hostinger. Faltavam HSTS, `nosniff`, a proteção contra embutir o site em outra
página (clickjacking), a política de referência e uma CSP que limitasse scripts. Não há
painel para cabeçalhos por aplicação Node no hPanel. As páginas são estáticas, servidas
pelo tratador de arquivos do `@astrojs/node`, que o middleware do Astro não alcança.

## Decisão

- `scripts/iniciar.ts` sobe o servidor do Astro com `ASTRO_NODE_AUTOSTART=disabled` e
  passa toda requisição por `aplicarCabecalhos` (`src/cabecalhos-seguranca.ts`) antes do
  tratador do Astro. Assim páginas, arquivos e `/api/leads` recebem os mesmos cabeçalhos:
  HSTS de 1 ano (sem `includeSubDomains`, porque nem todo subdomínio de vandy.com.br está confirmado em HTTPS),
  `nosniff`, `X-Frame-Options: DENY` com `frame-ancestors 'none'`,
  `Referrer-Policy: strict-origin-when-cross-origin` e `Permissions-Policy` desligando
  câmera, microfone, localização e pagamento.
- A CSP de scripts e estilos usa o `security.csp` do Astro: um `<meta>` por página com o
  hash de cada script e estilo gerado no build. A única origem externa é o Turnstile
  (`challenges.cloudflare.com`, em `script-src` e `frame-src`). `form-action`, `base-uri`,
  `connect-src` e `object-src` ficam restritos ao próprio site.
- O e2e confere os cabeçalhos em páginas, arquivos e na rota, a ausência de violações de
  CSP no console e um teto de 150 KB baixados do site por página.

## Alternativas consideradas

- **Cabeçalhos no `.htaccess` ou na CDN:** a aplicação Node da Hostinger não lê
  `.htaccess`, e a CDN não tem configuração de cabeçalhos por site.
- **Middleware do Astro:** só roda nas rotas do servidor; as páginas estáticas ficariam sem.
- **CSP com `'unsafe-inline'`:** mais simples, mas não impede script injetado, que é o
  motivo de ter CSP.

## Consequências

- Script ou estilo novo de fora do site exige incluir a origem em `astro.config.mjs`;
  sem isso o navegador bloqueia, e o teste de CSP do e2e falha.
- `<script is:inline>` com conteúdo e `style="..."` no HTML passam a depender do hash
  que o Astro calcula; o Shiki fica desligado (`markdown.syntaxHighlight: false`).
- Subir para HSTS com `includeSubDomains` ou `preload` só depois de confirmar que todos
  os subdomínios de vandy.com.br respondem em HTTPS.
