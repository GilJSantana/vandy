# 0012. Origem e IP do visitante atrás do proxy da Hostinger

- **Status:** Aceito
- **Data:** 2026-12-03
- **Decisores:** Gilmar de Jesus Santana

## Contexto

A aplicação Node da Hostinger fica atrás de um proxy. No Astro 7:

- `security.checkOrigin` compara o cabeçalho `Origin` com a URL da requisição, que atrás
  do proxy vira `http://localhost:PORTA` (a menos que `security.allowedDomains` esteja
  configurado). Quando recusa, responde com mensagem própria, que revela a verificação.
- `clientAddress` só usa o `X-Forwarded-For` com `allowedDomains`, e usa a **primeira**
  entrada, que o próprio visitante consegue forjar.
- O limite de corpo padrão do adaptador Node é de 1 GiB.

O ADR 0010 pede checagem de `Origin`, limite por IP e erros genéricos.

## Decisão

- `security.checkOrigin: false`. `/api/leads` compara `Origin` com a origem de `SITE_URL`
  (variável de ambiente) e recusa quando não bate ou falta.
- O IP é a **última** entrada do `X-Forwarded-For` (a que o proxy acrescenta), quando for um
  IP válido; senão, `clientAddress`. O IP só existe em memória: vira HMAC-SHA256 com
  `IP_HASH_SALT`.
- Limite de corpo de 64 KB no adaptador e de 8 KB na rota, lido em stream (vale sem
  `Content-Length`).
- Sem `Accept: application/json`, a rota responde 303 para destinos fixos
  (`/?envio=ok#quero-revender` ou `/?envio=erro#quero-revender`), nunca JSON cru.

## Alternativas consideradas

- **`checkOrigin` com `allowedDomains`:** depende de cabeçalhos do proxy e mantém a
  mensagem de erro do Astro, que revela a verificação.
- **Primeira entrada do `X-Forwarded-For`:** forjável pelo visitante, o que anula o limite por IP.

## Consequências

- `SITE_URL` precisa estar certa em cada ambiente (`https://hml.vandy.com.br`,
  `https://vandy.com.br`); errada, todo envio é recusado.
- É preciso conferir em homologação que o proxy da Hostinger acrescenta o IP real como
  última entrada do `X-Forwarded-For`. Se não acrescentar, todo envio cai no IP do proxy e o
  limite passa a valer para todos juntos.
- Se surgir outra rota no servidor, ela não tem checagem de origem automática.
