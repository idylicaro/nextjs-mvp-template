import { spawn, type ChildProcess } from "node:child_process";
import { resetTestDatabase } from "./test-database.ts";
import { TEST_SERVER_URL } from "./test-server-url.ts";

const SERVER_WAIT_MS = 90_000;

async function isServerUp(): Promise<boolean> {
  try {
    return (await fetch(`${TEST_SERVER_URL}/api/v1/status`)).ok;
  } catch {
    return false;
  }
}

async function waitForServer(server: ChildProcess): Promise<void> {
  const deadline = Date.now() + SERVER_WAIT_MS;
  while (Date.now() < deadline && server.exitCode === null) {
    if (await isServerUp()) return;
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  throw new Error(
    `Invalid test server: got no response (exit ${server.exitCode}), expected 200 at ${TEST_SERVER_URL}/api/v1/status`,
  );
}

function startServer(databaseUrl: string): ChildProcess {
  const port = new URL(TEST_SERVER_URL).port;
  return spawn("node_modules/.bin/next", ["dev", "-p", port], {
    env: {
      ...process.env,
      NODE_ENV: "development",
      DATABASE_URL: databaseUrl,
      NEXT_DIST_DIR: ".next-test",
    },
    stdio: ["ignore", "ignore", "inherit"],
    // Own process group, so Next child processes are stopped too.
    detached: true,
  });
}

/**
 * Vitest global setup: clean test database and a dedicated server on port 3001.
 *
 * Example: globalSetup: ["tests/orchestrator.ts"]
 */
export default async function setupIntegration(): Promise<() => void> {
  process.loadEnvFile(".env.development");
  const databaseUrl = process.env.TEST_DATABASE_URL;
  if (!databaseUrl) {
    throw new Error(
      "Invalid TEST_DATABASE_URL: got empty, expected a postgres:// URL",
    );
  }
  if (await isServerUp()) {
    throw new Error(
      `Invalid port: a server is already running at ${TEST_SERVER_URL}, expected a free port`,
    );
  }
  await resetTestDatabase(databaseUrl);
  const server = startServer(databaseUrl);
  const stopServer = () => void process.kill(-server.pid!, "SIGTERM");
  await waitForServer(server).catch((error: unknown) => {
    if (server.exitCode === null) stopServer();
    throw error;
  });
  return stopServer;
}
