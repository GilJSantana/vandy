# 0005. Arquitetura de portas e adaptadores

- **Status:** Aceito
- **Data:** 2026-12-01
- **Decisores:** Gilmar de Jesus Santana

## Contexto

O projeto deve seguir SOLID e ser fácil de testar e de mudar de fornecedor
(hospedagem, banco, envio de e-mail, anti-robô).

## Decisão

Organizar o código em domínio, casos de uso, portas (interfaces) e adaptadores.
O domínio não importa nada externo. A ligação entre portas e adaptadores fica
apenas em `src/composicao.ts`.

| Princípio | Aplicação |
| --- | --- |
| S | A rota só recebe e responde; validar, gravar e avisar são peças separadas |
| O | Marca nova é um arquivo Markdown novo, sem mudar código |
| L | `RepositorioLeadsEmMemoria` substitui o MariaDB nos testes |
| I | Quem só grava leads não recebe métodos de consulta ou exclusão |
| D | Casos de uso dependem de interfaces; a composição escolhe a implementação |

## Alternativas consideradas

- **Lógica direto na rota:** mais rápido no início, difícil de testar e de mudar.

## Consequências

- Testes de casos de uso rodam sem banco.
- Um pouco mais de arquivos para um projeto pequeno; aceito pelo ganho de clareza.
