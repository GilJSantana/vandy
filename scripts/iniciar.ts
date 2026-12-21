// Compilado no build para dist/iniciar.mjs; é o que `npm start` roda (ADR 0011).
// 1. confere variáveis, 2. migra o banco (GET_LOCK), 3. agenda a limpeza diária,
// 4. sobe o servidor Astro. Cada etapa vai para o console e para logs/inicializacao.log,
// sem valores de variáveis nem dados pessoais.
import { appendFileSync, existsSync, mkdirSync } from 'node:fs';
import type { IncomingMessage, Server, ServerResponse } from 'node:http';
import { fileURLToPath } from 'node:url';
import { atenderAgentes } from '../src/agentes';
import { aplicarCabecalhos } from '../src/cabecalhos-seguranca';
import { apagarLeadsVencidos } from '../src/casos-de-uso/apagar-leads-vencidos';
import {
  ambiente,
  ocultarSegredos,
  portas,
  prepararBanco,
  variaveisFaltando,
} from '../src/composicao';

const UM_DIA = 24 * 60 * 60 * 1000;
// Ao lado do iniciar.mjs: dist/logs no repositório, logs/ na raiz quando só dist/ é publicado.
const PASTA_LOGS = fileURLToPath(new URL('./logs/', import.meta.url));

function registrar(linha: string, erro = false): void {
  const texto = ocultarSegredos(linha);
  if (erro) console.error(texto);
  else console.info(texto);
  try {
    mkdirSync(PASTA_LOGS, { recursive: true });
    appendFileSync(`${PASTA_LOGS}inicializacao.log`, `${new Date().toISOString()} ${texto}\n`);
  } catch {
    // Disco sem escrita não pode derrubar a subida: o console já recebeu a linha.
  }
}

function descrever(erro: unknown): string {
  if (!(erro instanceof Error)) return String(erro);
  const codigo = (erro as { code?: string }).code;
  const texto = codigo ? `${codigo} ${erro.message}` : erro.message;
  // O Drizzle embrulha o erro do mysql2: o código real (ER_ACCESS_DENIED_ERROR,
  // ECONNREFUSED) fica em cause. Da causa sai só o código, porque a mensagem do
  // banco pode repetir valores (ER_DUP_ENTRY).
  const causa = erro.cause;
  if (causa === undefined) return texto;
  const codigoCausa = causa instanceof Error ? (causa as { code?: string }).code : undefined;
  return `${texto} (causa: ${codigoCausa ?? (causa instanceof Error ? causa.name : String(causa))})`;
}

/** Falha antes do servidor: registra e sai já, sem esperar conexão pendurada. */
function abortar(linha: string): never {
  registrar(linha, true);
  process.exit(1);
}

process.on('unhandledRejection', (erro) => {
  registrar(`erro não tratado: ${descrever(erro)}`, true);
  process.exitCode = 1;
});

async function limpar(): Promise<void> {
  try {
    const { leads, limites } = await apagarLeadsVencidos(portas().repositorio);
    console.info(`Limpeza diária: ${leads} leads vencidos e ${limites} janelas de limite apagados`);
  } catch (erro) {
    // Erro capturado: a limpeza nunca derruba o servidor. Nenhum dado pessoal no log.
    console.error('Falha na limpeza diária:', erro instanceof Error ? erro.message : 'erro');
  }
}

/** dist/drizzle (copiada no build) e, se não houver, drizzle/ na raiz do projeto. */
function acharMigracoes(): string | undefined {
  for (const relativo of ['./drizzle/', '../drizzle/']) {
    const pasta = fileURLToPath(new URL(relativo, import.meta.url));
    const existe = existsSync(pasta);
    registrar(`migrações: pasta em ${pasta}, existe=${existe ? 'sim' : 'não'}`);
    if (existe) return pasta;
  }
  return undefined;
}

async function iniciar(): Promise<void> {
  let etapa = 'variáveis';
  try {
    const faltando = variaveisFaltando();
    if (faltando.length > 0) {
      abortar(`variáveis: faltando ${faltando.join(', ')}`);
    }
    // Valida formatos (SMTP_PORT, SITE_URL) antes de tocar no banco.
    portas();
    ambiente();
    registrar('variáveis: ok');

    etapa = 'migrações';
    const pasta = acharMigracoes();
    if (!pasta) {
      abortar('migrações: nenhuma pasta drizzle encontrada');
    }
    registrar(`migrações: usando ${pasta}`);

    etapa = 'banco';
    const aplicadas = await prepararBanco(pasta, () => {
      registrar('banco: conectado');
      etapa = 'migrações';
    });
    registrar(`migrações aplicadas: ${aplicadas}`);

    void limpar();
    // ponytail: timer no processo; reinício zera a contagem, mas a limpeza roda de novo ao subir.
    setInterval(() => void limpar(), UM_DIA).unref();

    etapa = 'servidor';
    registrar('servidor: subindo');
    // Caminho montado em tempo de execução: o esbuild não tenta empacotar o servidor.
    // Sem autostart: o servidor sobe aqui para receber os cabeçalhos de segurança (ADR 0014).
    process.env['ASTRO_NODE_AUTOSTART'] = 'disabled';
    const { startServer } = (await import(new URL('./server/entry.mjs', import.meta.url).href)) as {
      startServer: () => { server: { server: Server }; done: Promise<void> };
    };
    const { server, done } = startServer();
    // Troca o tratador no mesmo tique do listen: nenhuma requisição chega antes.
    const http = server.server;
    const tratadores = http.listeners('request') as ((...a: unknown[]) => void)[];
    http.removeAllListeners('request');
    http.on('request', (req: IncomingMessage, res: ServerResponse) => {
      aplicarCabecalhos(res);
      atenderAgentes(req, res);
      for (const tratar of tratadores) tratar.call(http, req, res);
    });
    done.catch((erro: unknown) => abortar(`servidor: falhou: ${descrever(erro)}`));
  } catch (erro) {
    abortar(`${etapa}: falhou: ${descrever(erro)}`);
  }
}

await iniciar();
