import { createDatabase } from "infra/database";
import { createJsonLogger } from "infra/logger";
import { createNotesRoute } from "routes/notes-route";

export const { GET, POST } = createNotesRoute(
  createDatabase(process.env),
  createJsonLogger(console.error),
);
