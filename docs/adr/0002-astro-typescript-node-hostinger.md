# 0002. Astro + TypeScript como aplicação Node.js na Hostinger

- **Status:** Aceito
- **Data:** 2026-12-01
- **Decisores:** Gilmar de Jesus Santana

## Contexto

A hospedagem da Vandy é Hostinger, plano com suporte a aplicações Node.js
(Node 24, 22, 20 e 18 no painel) e deploy automático a partir do GitHub. A Hostinger
só roda Python em VPS. O site é majoritariamente conteúdo, com um formulário.

## Decisão

Construir o site em Astro com TypeScript, usando o adaptador Node. As páginas são
geradas como HTML estático no build; só a rota `/api/leads` roda sob demanda.
Node 22. Projeto inteiro em TypeScript, sem Python no repositório.

## Alternativas consideradas

- **Python (Flask) no servidor:** exigiria trocar o plano por uma VPS e administrar o servidor.
- **Next.js:** mais pesado para um site de conteúdo; o Astro entrega HTML estático por padrão.
- **HTML estático + PHP para o formulário:** duas tecnologias e sem tipagem compartilhada.

## Consequências

- Site rápido e barato de servir; o banco só é usado pelo formulário.
- Validação, tipos e conteúdo compartilham os mesmos schemas Zod.
- Python fica para os projetos de dados e IA do piloto, em repositórios próprios.
