import type { Queryable } from "infra/database";
import type { Logger } from "infra/logger";
import { readSystemStatus } from "models/status";
import { guardRoute } from "routes/http";

/**
 * Creates the status route with injected dependencies.
 *
 * Example: export const { GET } = createStatusRoute(database, logger);
 */
export function createStatusRoute(database: Queryable, logger: Logger) {
  return {
    GET: (): Promise<Response> =>
      guardRoute(logger, "status_read_failed", async () =>
        Response.json(await readSystemStatus(database, new Date())),
      ),
  };
}
