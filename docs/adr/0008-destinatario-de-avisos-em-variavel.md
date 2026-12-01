# 0008. Destinatário dos avisos em variável de ambiente, sem painel

- **Status:** Aceito
- **Data:** 2026-12-01
- **Decisores:** Gilmar de Jesus Santana

## Contexto

Cada lead gera um aviso por e-mail. O destinatário inicial é vandy@vandy.com.br
e pode mudar no futuro. Um painel administrativo exigiria login, senha forte,
segundo fator, sessões e proteção contra força bruta.

## Decisão

O destinatário fica na variável `LEADS_AVISO_PARA` (aceita vários endereços
separados por vírgula), editada no hPanel. Sem painel administrativo na Fase 1.
Os e-mails saem por uma caixa do domínio `vandy.com.br`, com SPF, DKIM e DMARC.

## Alternativas consideradas

- **Endereço fixo no código:** exige deploy para mudar.
- **Painel administrativo:** custo de segurança alto para um campo que muda raramente.

## Consequências

- Mudar o destinatário é editar a variável e reiniciar a aplicação.
- Quando houver um painel para consultar leads, este parâmetro migra para lá (novo ADR).
