import pg, { type PoolClient, type QueryResultRow } from 'pg';

const globalDatabase = globalThis as typeof globalThis & { flgPool?: pg.Pool };

function getPool() {
  if (!process.env.DATABASE_URL) throw new Error('Inicie o FLG Select com npm run dev para preparar o PostgreSQL.');
  return globalDatabase.flgPool ??= new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 10, connectionTimeoutMillis: 5000 });
}

export async function query<T extends QueryResultRow>(sql: string, parameters: unknown[] = []) {
  return getPool().query<T>(sql, parameters);
}

export async function transaction<T>(callback: (client: PoolClient) => Promise<T>): Promise<T> {
  const client = await getPool().connect();
  try {
    await client.query('BEGIN');
    const result = await callback(client);
    await client.query('COMMIT');
    return result;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}
