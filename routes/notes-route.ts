import type { Queryable } from "infra/database";
import type { Logger } from "infra/logger";
import { createNote, listNotes, noteDraftSchema } from "models/notes";
import { errorResponse, guardRoute, readBody } from "routes/http";

/**
 * Creates the notes collection route: list and create.
 *
 * Example: export const { GET, POST } = createNotesRoute(database, logger);
 */
export function createNotesRoute(database: Queryable, logger: Logger) {
  return {
    GET: (): Promise<Response> =>
      guardRoute(logger, "notes_list_failed", async () =>
        Response.json(await listNotes(database)),
      ),
    POST: (request: Request): Promise<Response> =>
      guardRoute(logger, "note_create_failed", async () => {
        const draft = await readBody(request, noteDraftSchema);
        if (!draft.ok) return errorResponse(400, draft.problems);
        const note = await createNote(database, draft.value);
        return Response.json(note, { status: 201 });
      }),
  };
}
