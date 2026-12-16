import type { Queryable } from "infra/database";
import { schema } from "infra/validation";

export const noteDraftSchema = schema.object({
  title: schema.string().trim().min(1).max(120),
  body: schema.string().max(10_000),
});

export const noteIdSchema = schema.uuid();

export type NoteDraft = schema.infer<typeof noteDraftSchema>;

export type Note = NoteDraft & { id: string; created_at: Date };

const COLUMNS = "id, title, body, created_at";

/**
 * Lists notes, newest first.
 *
 * Example: await listNotes(database);
 */
export function listNotes(database: Queryable): Promise<Note[]> {
  return database.query<Note>(
    `SELECT ${COLUMNS} FROM notes ORDER BY created_at DESC, id DESC LIMIT 100;`,
  );
}

/**
 * Finds a note by id, or undefined if it does not exist.
 *
 * Example: await findNote(database, noteId);
 */
export async function findNote(
  database: Queryable,
  id: string,
): Promise<Note | undefined> {
  const [note] = await database.query<Note>(
    `SELECT ${COLUMNS} FROM notes WHERE id = $1;`,
    [id],
  );
  return note;
}

/**
 * Creates an already validated note.
 *
 * Example: await createNote(database, { title: "Idea", body: "" });
 */
export async function createNote(
  database: Queryable,
  draft: NoteDraft,
): Promise<Note> {
  const [note] = await database.query<Note>(
    `INSERT INTO notes (title, body) VALUES ($1, $2) RETURNING ${COLUMNS};`,
    [draft.title, draft.body],
  );
  if (!note) {
    throw new Error("Invalid insert: got 0 rows, expected 1 note");
  }
  return note;
}

/**
 * Replaces title and body. Returns undefined if the note does not exist.
 *
 * Example: await updateNote(database, noteId, draft);
 */
export async function updateNote(
  database: Queryable,
  id: string,
  draft: NoteDraft,
): Promise<Note | undefined> {
  const [note] = await database.query<Note>(
    `UPDATE notes SET title = $2, body = $3 WHERE id = $1 RETURNING ${COLUMNS};`,
    [id, draft.title, draft.body],
  );
  return note;
}

/**
 * Deletes a note and tells whether it existed.
 *
 * Example: const existed = await deleteNote(database, noteId);
 */
export async function deleteNote(
  database: Queryable,
  id: string,
): Promise<boolean> {
  const rows = await database.query(
    "DELETE FROM notes WHERE id = $1 RETURNING id;",
    [id],
  );
  return rows.length > 0;
}
