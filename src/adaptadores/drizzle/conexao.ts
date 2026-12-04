import { drizzle } from 'drizzle-orm/mysql2';
import { migrate } from 'drizzle-orm/mysql2/migrator';
import mysql from 'mysql2/promise';
import * as schema from './schema';

// timezone 'Z': Date entra e sai do banco em UTC.
export function criarBanco(url: string) {
  return drizzle(mysql.createPool({ uri: url, timezone: 'Z', connectionLimit: 5 }), {
    schema,
    mode: 'default',
  });
}

export type Banco = ReturnType<typeof criarBanco>;

async function contarMigracoes(conexao: mysql.Connection): Promise<number> {
  try {
    const [linhas] = await conexao.query<mysql.RowDataPacket[]>(
      'SELECT COUNT(*) AS n FROM __drizzle_migrations',
    );
    return Number(linhas[0]?.['n'] ?? 0);
  } catch (erro) {
    // Banco novo: a tabela de controle só nasce na primeira migração.
    if ((erro as { code?: string }).code === 'ER_NO_SUCH_TABLE') return 0;
    throw erro;
  }
}

/**
 * Aplica as migrações de `pasta` segurando um GET_LOCK, para que duas
 * instâncias subindo juntas não migrem ao mesmo tempo. Devolve quantas aplicou.
 */
export async function migrar(
  url: string,
  pasta = 'drizzle',
  aoConectar?: () => void,
): Promise<number> {
  const conexao = await mysql.createConnection({ uri: url, timezone: 'Z' });
  try {
    aoConectar?.();
    const [linhas] = await conexao.query<mysql.RowDataPacket[]>(
      "SELECT GET_LOCK('vandy_migracoes', 60) AS ok",
    );
    if (linhas[0]?.['ok'] !== 1) throw new Error('Não foi possível obter o lock de migração');
    try {
      const antes = await contarMigracoes(conexao);
      await migrate(drizzle(conexao), { migrationsFolder: pasta });
      return (await contarMigracoes(conexao)) - antes;
    } finally {
      await conexao.query("SELECT RELEASE_LOCK('vandy_migracoes')");
    }
  } finally {
    await conexao.end();
  }
}
