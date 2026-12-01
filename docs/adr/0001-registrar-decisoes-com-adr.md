# 0001. Registrar decisões com ADRs

- **Status:** Aceito
- **Data:** 2026-12-01
- **Decisores:** Gilmar de Jesus Santana

## Contexto

O projeto é desenvolvido por uma pessoa com apoio do Claude Code. Sem registro,
o motivo de cada escolha se perde entre sessões e fica difícil explicar o projeto
ao dono da Vandy ou a quem assumir a manutenção.

## Decisão

Toda decisão que muda estrutura, stack, hospedagem, dados ou segurança é registrada
em `docs/adr/` no formato do `0000-template.md`, numerada em sequência.

## Alternativas consideradas

- **Só o plano de desenvolvimento:** mistura decisão com tarefa e muda o tempo todo.
- **Comentários no código:** não cobrem decisões de hospedagem e processo.

## Consequências

- O Claude Code lê os ADRs antes de propor mudanças estruturais.
- PR que muda uma decisão aceita precisa trazer um ADR novo.
