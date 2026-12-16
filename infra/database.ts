import { Client } from "pg";
import { readServerEnv, type EnvSource } from "infra/env";

export type Queryable = {
  query<Row extends object>(
    text: string,
    params?: readonly unknown[],
  ): Promise<Row[]>;
};

export type Database = Queryable & {
  transaction<Result>(
    work: (session: Queryable) => Promise<Result>,
  ): Promise<Result>;
};

export type Connection = Queryable & { close(): Promise<void> };
export type Connect = (databaseUrl: string) => Promise<Connection>;

/**
 * Opens a real Postgres connection.
 *
 * Example: const connection = await connectPostgres(databaseUrl);
 */
export const connectPostgres: Connect = async (databaseUrl) => {
  const client = new Client({ connectionString: databaseUrl });
  await client.connect();
  return {
    async query<Row extends object>(
      text: string,
      params: readonly unknown[] = [],
    ): Promise<Row[]> {
      return (await client.query<Row>(text, [...params])).rows;
    },
    close: () => client.end(),
  };
};

/**
 * Creates the database access, opening one connection per query or transaction.
 * The environment is read on use, because `next build` imports routes without DATABASE_URL.
 *
 * Example: await createDatabase(process.env).query("SELECT 1;");
 */
export function createDatabase(
  env: EnvSource,
  connect: Connect = connectPostgres,
): Database {
  async function withConnection<Result>(
    work: (connection: Connection) => Promise<Result>,
  ): Promise<Result> {
    const connection = await connect(readServerEnv(env).databaseUrl);
    try {
      return await work(connection);
    } finally {
      await connection.close();
    }
  }
  return {
    query: <Row extends object>(text: string, params?: readonly unknown[]) =>
      withConnection((connection) => connection.query<Row>(text, params)),
    transaction: (work) =>
      withConnection((connection) => runInTransaction(connection, work)),
  };
}

async function runInTransaction<Result>(
  connection: Connection,
  work: (session: Queryable) => Promise<Result>,
): Promise<Result> {
  await connection.query("BEGIN");
  try {
    const result = await work(connection);
    await connection.query("COMMIT");
    return result;
  } catch (error: unknown) {
    await connection.query("ROLLBACK");
    throw error;
  }
}
