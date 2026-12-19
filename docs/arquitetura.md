# Arquitetura

Visão da arquitetura do site da Vandy no modelo C4 (contexto, contêineres e
componentes). As decisões que levaram a ela estão em [adr/](adr/README.md).

## 1. Contexto

O site apresenta a Vandy e capta novos clientes. A venda acontece na loja Mercos,
que continua sendo o sistema de pedidos.

```mermaid
flowchart LR
    lojista["Lojista, escola, academia<br/>(visitante)"]
    industria["Indústria ou marca<br/>(visitante)"]
    vandy["Equipe Vandy<br/>(recebe avisos)"]
    site["Site institucional<br/>vandy.com.br"]
    loja["Loja Mercos<br/>vandy.meuspedidos.com.br"]
    email["Caixa vandy@vandy.com.br"]

    lojista -->|conhece a empresa, envia cadastro| site
    industria -->|conhece a empresa, envia contato| site
    site -->|links 'Acessar catálogo', 'Já sou cliente'| loja
    lojista -->|faz pedidos| loja
    site -->|aviso de novo lead| email
    email --> vandy
```

## 2. Contêineres

```mermaid
flowchart TB
    subgraph hostinger["Hostinger (hPanel)"]
        app["Aplicação Node.js<br/>Astro: páginas estáticas + rota /api/leads"]
        db[("MariaDB 11.8<br/>leads, consentimentos, limite_envios")]
        smtp["E-mail do domínio<br/>SPF, DKIM, DMARC"]
    end
    subgraph github["GitHub"]
        repo["Repositório GilJSantana/vandy"]
        actions["GitHub Actions<br/>ci.yml, promover.yml"]
    end
    turnstile["Cloudflare Turnstile"]
    mercos["Loja Mercos<br/>vandy.meuspedidos.com.br"]

    repo -->|push na main / producao| app
    actions -->|valida PRs, promove main → producao| repo
    app --> db
    app --> smtp
    app -->|verifica token anti-robô| turnstile
    app -.->|apenas links| mercos
```

| Contêiner | Responsabilidade | Tecnologia |
| --- | --- | --- |
| Aplicação | Servir as páginas e receber o formulário | Astro, adaptador Node, Node 22 |
| Banco | Guardar leads, aceites LGPD e controle de envios | MariaDB 11.8 da Hostinger, Drizzle (dialeto `mysql`) |
| E-mail | Avisar a Vandy de cada lead | SMTP da Hostinger |
| Turnstile | Diferenciar pessoa de robô sem captcha visual | Cloudflare |
| Loja Mercos | Catálogo, preços e pedidos | Fora do escopo; só recebe links |

## 3. Componentes da aplicação

```mermaid
flowchart LR
    subgraph entrada["Entrada"]
        paginas["Páginas Astro"]
        rota["api/leads.ts"]
        limpeza["Rotina diária de limpeza"]
    end
    subgraph casos["Casos de uso"]
        registrar["registrarLead"]
        apagar["apagarLeadsVencidos"]
    end
    subgraph dominio["Domínio"]
        lead["Lead, Consentimento,<br/>regras de validação"]
    end
    subgraph portas["Portas"]
        repoP["RepositorioLeads"]
        notP["Notificador"]
        antiP["VerificadorAntiRobo"]
    end
    subgraph adaptadores["Adaptadores"]
        drizzle["RepositorioLeadsDrizzle"]
        smtpA["NotificadorSmtp"]
        turn["VerificadorTurnstile"]
        mem["RepositorioLeadsEmMemoria<br/>(testes)"]
    end

    rota --> registrar
    limpeza --> apagar
    registrar --> lead
    registrar --> repoP & notP & antiP
    apagar --> repoP
    drizzle -.implementa.-> repoP
    mem -.implementa.-> repoP
    smtpA -.implementa.-> notP
    turn -.implementa.-> antiP
```

A ligação entre portas e adaptadores acontece só em `src/composicao.ts`.

### Onde ficam os testes

| Tipo | Local | Ferramenta | O que cobre |
| --- | --- | --- | --- |
| Unidade | Ao lado do código (`*.test.ts`) | Vitest | Domínio e casos de uso, com adaptadores de `adaptadores/em-memoria/` |
| Integração | `tests/integracao/` | Vitest | Adaptadores reais (MariaDB local, SMTP de teste) e a rota `/api/leads` |
| E2E | `tests/e2e/` | Playwright | Fluxos no navegador sobre o build |

## 4. Fluxo do formulário

```mermaid
sequenceDiagram
    participant V as Visitante
    participant R as /api/leads
    participant T as Turnstile
    participant DB as MariaDB
    participant E as E-mail

    V->>R: POST (dados + token Turnstile)
    R->>R: Origin, limite por IP, campo-isca
    R->>T: valida token
    T-->>R: ok
    R->>R: validação Zod
    R->>DB: grava lead + consentimento (transação)
    R->>E: aviso para LEADS_AVISO_PARA
    R-->>V: 200 "Recebemos seu cadastro"
```

Falha no e-mail não desfaz o cadastro: o lead fica gravado com `notificado_em` vazio
e o erro vai para o log com o ID do lead. O envio exige TLS.

## 5. Modelo de dados

**leads**

| Campo | Tipo | Observação |
| --- | --- | --- |
| id | UUID | Gerado pela aplicação |
| tipo | enum | `revenda` ou `industria` |
| nome, empresa | texto | Obrigatórios |
| tipo_negocio | enum | Loja, escola, academia, clube, indústria, outro |
| cidade | texto | Obrigatório |
| whatsapp | texto | Obrigatório, normalizado para +55 |
| email, cnpj, mensagem | texto | Opcionais; CNPJ com dígito verificador |
| origem | texto | Página e UTM de origem |
| status | enum | novo, em contato, virou cliente, descartado |
| criado_em | data e hora | UTC |
| notificado_em | data e hora | UTC; vazio quando o aviso por e-mail falhou |

**consentimentos**: id, lead_id, versao_politica, aceito_em, ip_hash (hash do IP com sal).

**limite_envios**: chave (hash do IP), janela, contagem.

Retenção: leads não convertidos são apagados 12 meses após `criado_em` (ADR 0009), com o
consentimento (`ON DELETE CASCADE`). A mesma rotina diária apaga janelas de `limite_envios`
com mais de um dia. Ela roda dentro do processo da aplicação (ADR 0011).

## 6. Ambientes e deploy

| Ambiente | Endereço | Branch | Como chega lá |
| --- | --- | --- | --- |
| Homologação | `hml.vandy.com.br` | `main` | Merge de PR aprovado no CI |
| Produção | `vandy.com.br` | `producao` | `promover.yml` com aprovação manual |

Rollback: reapontar `producao` para a tag anterior.

## 7. Variáveis de ambiente

| Variável | Uso |
| --- | --- |
| `DATABASE_URL` | Conexão com o MariaDB (formato `mysql://`) |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` | Envio dos avisos |
| `LEADS_AVISO_PARA` | Destinatários dos avisos, separados por vírgula |
| `TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` | Anti-robô |
| `IP_HASH_SALT` | Sal do hash de IP |
| `SITE_URL` | Endereço público, lido no build e na execução: base da canônica, do `sitemap.xml` e do `robots.txt` (só `https://vandy.com.br` é indexável) e do `Origin` do formulário (ADR 0012) |

A versão da política de privacidade fica no frontmatter de `src/content/politica.md`.
