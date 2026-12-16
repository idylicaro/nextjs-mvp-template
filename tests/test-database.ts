import { runner } from "node-pg-migrate";
import { connectPostgres, type Connect } from "infra/database";

/**
 * Extracts the test database name and the maintenance URL of the same server.
 * Rejects databases without the _test suffix, because their content is wiped.
 *
 * Example: parseTestDatabaseUrl(process.env.TEST_DATABASE_URL);
 */
export function parseTestDatabaseUrl(testUrl: string | undefined) {
  const url = new URL(testUrl || "postgres://invalid/");
  const name = url.pathname.slice(1);
  if (!/^[a-z0-9_]+_test$/.test(name)) {
    throw new Error(
      `Invalid test database: got ${JSON.stringify(name)}, expected a name ending in _test`,
    );
  }
  url.pathname = "/postgres";
  return { name, maintenanceUrl: url.toString() };
}

/**
 * Recreates the test database from scratch and applies migrations.
 *
 * Example: await resetTestDatabase(testUrl);
 */
export async function resetTestDatabase(
  testUrl: string,
  connect: Connect = connectPostgres,
): Promise<void> {
  const { name, maintenanceUrl } = parseTestDatabaseUrl(testUrl);
  const connection = await connect(maintenanceUrl);
  try {
    await connection.query(`DROP DATABASE IF EXISTS "${name}" WITH (FORCE);`);
    await connection.query(`CREATE DATABASE "${name}";`);
  } finally {
    await connection.close();
  }
  await runner({
    databaseUrl: testUrl,
    dir: "infra/migrations",
    direction: "up",
    migrationsTable: "pgmigrations",
    log: () => {},
  });
}
