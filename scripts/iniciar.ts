// Compilado no build para dist/iniciar.mjs; é o que `npm start` roda (ADR 0011).
// 1. confere variáveis, 2. migra o banco (GET_LOCK), 3. agenda a limpeza diária,
// 4. sobe o servidor Astro. Cada etapa vai para o console e para logs/inicializacao.log,
// sem valores de variáveis nem dados pessoais.
import { appendFileSync, existsSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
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
  return codigo ? `${codigo} ${erro.message}` : erro.message;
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
      registrar(`variáveis: faltando ${faltando.join(', ')}`, true);
      process.exitCode = 1;
      return;
    }
    // Valida formatos (SMTP_PORT, SITE_URL) antes de tocar no banco.
    portas();
    ambiente();
    registrar('variáveis: ok');

    etapa = 'migrações';
    const pasta = acharMigracoes();
    if (!pasta) {
      registrar('migrações: nenhuma pasta drizzle encontrada', true);
      process.exitCode = 1;
      return;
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
    await import(new URL('./server/entry.mjs', import.meta.url).href);
  } catch (erro) {
    registrar(`${etapa}: falhou: ${descrever(erro)}`, true);
    process.exitCode = 1;
  }
}

await iniciar();
