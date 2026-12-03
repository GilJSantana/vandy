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

/**
 * Aplica as migrações de `drizzle/` segurando um GET_LOCK, para que duas
 * instâncias subindo juntas não migrem ao mesmo tempo.
 */
export async function migrar(url: string, pasta = 'drizzle'): Promise<void> {
  const conexao = await mysql.createConnection({ uri: url, timezone: 'Z' });
  try {
    const [linhas] = await conexao.query<mysql.RowDataPacket[]>(
      "SELECT GET_LOCK('vandy_migracoes', 60) AS ok",
    );
    if (linhas[0]?.['ok'] !== 1) throw new Error('Não foi possível obter o lock de migração');
    try {
      await migrate(drizzle(conexao), { migrationsFolder: pasta });
    } finally {
      await conexao.query("SELECT RELEASE_LOCK('vandy_migracoes')");
    }
  } finally {
    await conexao.end();
  }
}
