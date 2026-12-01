# 0009. Retenção de leads não convertidos por 12 meses

- **Status:** Aceito
- **Data:** 2026-12-01
- **Decisores:** Gilmar de Jesus Santana, dono da Vandy

## Contexto

A LGPD exige que dados pessoais sejam guardados só pelo tempo necessário à
finalidade, informado na política de privacidade.

## Decisão

Leads com status diferente de "virou cliente" são apagados 12 meses após
`criado_em`, junto com o consentimento, por uma rotina diária. O prazo consta
na política de privacidade.

## Consequências

- O usuário do banco da aplicação precisa de permissão `DELETE` nas próprias tabelas.
- Lead que vira cliente sai desta regra; o relacionamento passa a ser tratado na Mercos.
- A política de privacidade também cita a transferência internacional (backups da Hostinger nos EUA).
