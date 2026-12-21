# Registro de decisões de arquitetura (ADR)

Cada decisão que muda a estrutura do projeto vira um arquivo curto aqui, no
formato de `0000-template.md`.

Um ADR aceito não muda de decisão. Se a decisão mudar, cria-se um novo ADR que o
substitui, e o antigo passa a "Substituído por ADR NNNN".

Correções de fato que não mudam a decisão (uma versão, um nome de produto) podem
ser feitas no próprio ADR, com uma linha "Atualizado em" logo abaixo de "Decisores",
com a data e o que mudou:

```markdown
- **Atualizado em:** AAAA-MM-DD — o que foi corrigido
```

| Nº | Decisão | Status |
| --- | --- | --- |
| [0001](0001-registrar-decisoes-com-adr.md) | Registrar decisões com ADRs | Aceito |
| [0002](0002-astro-typescript-node-hostinger.md) | Astro + TypeScript como aplicação Node.js na Hostinger | Aceito |
| [0003](0003-catalogo-permanece-na-mercos.md) | Catálogo permanece na Mercos, sem integração por API | Aceito |
| [0004](0004-loja-no-subdominio-pedidos.md) | Loja em `pedidos.vandy.com.br`, sem redirecionamento `/pedidos` | Substituído por ADR 0015 |
| [0005](0005-portas-e-adaptadores.md) | Arquitetura de portas e adaptadores | Aceito |
| [0006](0006-mysql-drizzle-migracoes.md) | MariaDB com Drizzle; migrações na inicialização | Aceito |
| [0007](0007-deploy-por-branch-e-promocao.md) | Deploy por branch com promoção manual para produção | Aceito |
| [0008](0008-destinatario-de-avisos-em-variavel.md) | Destinatário dos avisos em variável de ambiente, sem painel | Aceito |
| [0009](0009-retencao-de-leads-12-meses.md) | Retenção de leads não convertidos por 12 meses | Aceito |
| [0010](0010-protecao-do-formulario.md) | Proteção do formulário em camadas | Aceito |
| [0011](0011-inicializacao-compilada-e-limpeza-no-processo.md) | Inicialização compilada no build e limpeza diária no processo | Aceito |
| [0012](0012-origem-e-ip-atras-do-proxy.md) | Origem e IP do visitante atrás do proxy da Hostinger | Aceito |
| [0013](0013-mapa-de-cobertura-em-svg-com-dados-agregados.md) | Mapa de cobertura em SVG próprio, com dados agregados da carteira | Aceito |
| [0014](0014-cabecalhos-de-seguranca-e-csp.md) | Cabeçalhos de segurança no processo e CSP com hashes do build | Aceito |
| [0015](0015-loja-no-endereco-da-mercos.md) | Loja no endereço da Mercos, `vandy.meuspedidos.com.br` | Aceito |
| [0016](0016-home-em-markdown-para-agentes.md) | Home em Markdown para agentes de IA, negociada no processo | Aceito |
