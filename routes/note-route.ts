import type { Queryable } from "infra/database";
import type { Logger } from "infra/logger";
import { validate } from "infra/validation";
import {
  deleteNote,
  findNote,
  noteDraftSchema,
  noteIdSchema,
  updateNote,
  type Note,
} from "models/notes";
import { errorResponse, guardRoute, readBody } from "routes/http";

export type NoteContext = { params: Promise<{ id: string }> };

const NOT_FOUND = "Note not found";

function noteResponse(note: Note | undefined): Response {
  return note ? Response.json(note) : errorResponse(404, NOT_FOUND);
}

/**
 * Creates the single note route: read, replace and delete.
 *
 * Example: export const { GET, PUT, DELETE } = createNoteRoute(database, logger);
 */
export function createNoteRoute(database: Queryable, logger: Logger) {
  // A non-UUID id cannot exist, and querying the database with it would fail.
  function withNoteId(
    context: NoteContext,
    respond: (id: string) => Promise<Response>,
  ): Promise<Response> {
    return guardRoute(logger, "note_request_failed", async () => {
      const id = validate(noteIdSchema, (await context.params).id);
      return id.ok ? respond(id.value) : errorResponse(404, NOT_FOUND);
    });
  }
  return {
    GET: (_request: Request, context: NoteContext): Promise<Response> =>
      withNoteId(context, async (id) =>
        noteResponse(await findNote(database, id)),
      ),
    PUT: (request: Request, context: NoteContext): Promise<Response> =>
      withNoteId(context, async (id) => {
        const draft = await readBody(request, noteDraftSchema);
        if (!draft.ok) return errorResponse(400, draft.problems);
        return noteResponse(await updateNote(database, id, draft.value));
      }),
    DELETE: (_request: Request, context: NoteContext): Promise<Response> =>
      withNoteId(context, async (id) =>
        (await deleteNote(database, id))
          ? new Response(null, { status: 204 })
          : errorResponse(404, NOT_FOUND),
      ),
  };
}
