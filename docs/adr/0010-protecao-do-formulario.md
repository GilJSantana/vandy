# 0010. Proteção do formulário em camadas

- **Status:** Aceito
- **Data:** 2026-12-01
- **Decisores:** Gilmar de Jesus Santana

## Contexto

O formulário é a única entrada de dados do site e o alvo mais provável de
spam, robôs e tentativas de injeção.

## Decisão

Aplicar, nesta ordem: checagem do cabeçalho `Origin`, limite de envios por IP
(tabela `limite_envios`, com hash do IP), campo-isca invisível, Cloudflare
Turnstile, validação Zod no servidor e tamanho máximo do corpo. Gravação em
transação. Mensagens de erro genéricas, sem indicar qual verificação falhou.

## Alternativas consideradas

- **reCAPTCHA:** mais intrusivo para o usuário e com mais rastreamento.
- **Só validação no navegador:** contornável.

## Consequências

- A CSP precisa liberar o domínio do Turnstile.
- Testes cobrem cada camada isoladamente.
