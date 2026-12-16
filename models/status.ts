import type { Queryable } from "infra/database";

export type SystemStatus = {
  updated_at: string;
  dependencies: {
    database: {
      version: string;
      max_connections: number;
      opened_connections: number;
    };
  };
};

type DatabaseStatusRow = SystemStatus["dependencies"]["database"];

// A single query, because each query opens a connection and would skew the count.
const DATABASE_STATUS_QUERY = `
  SELECT
    current_setting('server_version') AS version,
    current_setting('max_connections')::int AS max_connections,
    (
      SELECT count(*)::int FROM pg_stat_activity
      WHERE datname = current_database()
    ) AS opened_connections;
`;

/**
 * Reads the current state of the system and its dependencies.
 *
 * Example: await readSystemStatus(database, new Date());
 */
export async function readSystemStatus(
  database: Queryable,
  now: Date,
): Promise<SystemStatus> {
  const rows = await database.query<DatabaseStatusRow>(DATABASE_STATUS_QUERY);
  const [databaseStatus] = rows;
  if (!databaseStatus) {
    throw new Error(
      `Invalid status query: got ${rows.length} rows, expected 1`,
    );
  }
  return {
    updated_at: now.toISOString(),
    dependencies: { database: databaseStatus },
  };
}
