# 0011. Inicialização compilada no build e limpeza diária no processo

- **Status:** Aceito
- **Data:** 2026-12-03
- **Decisores:** Gilmar de Jesus Santana

## Contexto

O ADR 0006 manda rodar as migrações antes do servidor subir, e o ADR 0009 pede
uma rotina diária que apague leads vencidos. A aplicação Node da Hostinger roda
um único comando (`npm start`). O código das migrações e da limpeza está em
TypeScript, em `src/`, e deve passar pelos casos de uso e por `src/composicao.ts`.

## Decisão

- `scripts/iniciar.ts` é compilado pelo esbuild no `npm run build` para
  `dist/iniciar.mjs`, sem TypeScript em produção. `npm start` roda esse arquivo.
- O `dist/` é autossuficiente: roda sem `node_modules`. O `iniciar.mjs` embute
  todas as dependências, e um banner com `createRequire` atende as dependências
  CommonJS (`mysql2`, `nodemailer`). No build de produção, o Astro embute as
  dependências do servidor (`vite.ssr.noExternal`). Só o `sharp` fica de fora:
  ele é binário nativo e só é usado no build, porque as páginas com imagem são
  pré-renderizadas. Em produção, o `/_image` aponta para um endpoint que
  responde 404. No `astro dev` nada disso se aplica.
- Ele aplica as migrações segurando `GET_LOCK('vandy_migracoes')`, para que duas
  instâncias subindo juntas não migrem ao mesmo tempo; falha na subida se faltar
  alguma variável de ambiente.
- Agenda `apagarLeadsVencidos` com um timer no próprio processo: uma vez ao subir
  e depois a cada 24 horas. O timer usa `unref()` e todo erro é capturado e
  registrado sem dados pessoais; a limpeza nunca derruba o servidor.
- A mesma rotina apaga janelas de `limite_envios` com mais de um dia.
- Por fim importa `./server/entry.mjs`, o servidor do Astro.

## Alternativas consideradas

- **`tsx` em produção:** mais uma dependência de execução só para carregar TypeScript.
- **Cron do hPanel:** mais uma configuração manual fora do repositório, fácil de esquecer
  ao recriar a aplicação.
- **Migrações pelo CI:** descartado no ADR 0006.
- **Publicar `node_modules` com o `dist/` (ou rodar `npm ci --omit=dev` no servidor):**
  o ambiente publicado da Hostinger não trazia os pacotes (`Cannot find package
  'drizzle-orm'`). Depender disso é depender de um passo que não controlamos.

## Consequências

- Reiniciar a aplicação zera a contagem das 24 horas, mas a limpeza roda de novo ao subir.
- O processo do servidor e o da rotina são o mesmo: cada um tem seu pool de conexões
  (o script e o bundle do Astro carregam `composicao.ts` separadamente).
- O build copia `drizzle/` para `dist/drizzle`. `dist/iniciar.mjs` procura as migrações
  a partir do próprio arquivo: primeiro em `dist/drizzle`, depois em `drizzle/` na raiz.
  Não depende do diretório de execução, e funciona mesmo que a Hostinger publique só `dist/`.
- Cada etapa da subida é registrada no console e em `logs/inicializacao.log`, ao lado do
  `iniciar.mjs`, sem valores secretos. Se o arquivo não puder ser gravado, fica só o console.
  Qualquer falha encerra com código 1 (veja "Quando o deploy falha" no README).
- Custo do `dist/` autossuficiente: o bundle fica maior (cerca de 2 MB no `iniciar.mjs`
  e 3 MB no `dist/server`), e as atualizações de dependência só chegam à produção com
  um novo build. Um pacote que dependa de arquivo próprio em tempo de execução, ou um
  novo binário nativo, quebra o bundle. O teste de integração detecta isso, porque roda
  o `dist/` copiado para uma pasta temporária, sem `node_modules`.
