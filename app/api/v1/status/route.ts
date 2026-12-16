import { createDatabase } from "infra/database";
import { createJsonLogger } from "infra/logger";
import { createStatusRoute } from "routes/status-route";

export const { GET } = createStatusRoute(
  createDatabase(process.env),
  createJsonLogger(console.error),
);
