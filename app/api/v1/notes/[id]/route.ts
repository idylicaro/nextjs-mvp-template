import { createDatabase } from "infra/database";
import { createJsonLogger } from "infra/logger";
import { createNoteRoute } from "routes/note-route";

export const { GET, PUT, DELETE } = createNoteRoute(
  createDatabase(process.env),
  createJsonLogger(console.error),
);
