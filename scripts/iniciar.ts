// Compilado no build para dist/iniciar.mjs; é o que `npm start` roda (ADR 0011).
// 1. migra o banco (GET_LOCK), 2. agenda a limpeza diária, 3. sobe o servidor Astro.
import { apagarLeadsVencidos } from '../src/casos-de-uso/apagar-leads-vencidos';
import { ambiente, portas, prepararBanco } from '../src/composicao';

const UM_DIA = 24 * 60 * 60 * 1000;

async function limpar(): Promise<void> {
  try {
    const { leads, limites } = await apagarLeadsVencidos(portas().repositorio);
    console.info(`Limpeza diária: ${leads} leads vencidos e ${limites} janelas de limite apagados`);
  } catch (erro) {
    // Erro capturado: a limpeza nunca derruba o servidor. Nenhum dado pessoal no log.
    console.error('Falha na limpeza diária:', erro instanceof Error ? erro.message : 'erro');
  }
}

await prepararBanco();
// Falha na subida se faltar alguma variável de ambiente.
portas();
ambiente();

void limpar();
// ponytail: timer no processo; reinício zera a contagem, mas a limpeza roda de novo ao subir.
setInterval(() => void limpar(), UM_DIA).unref();

// Caminho montado em tempo de execução: o esbuild não tenta empacotar o servidor.
await import(new URL('./server/entry.mjs', import.meta.url).href);
