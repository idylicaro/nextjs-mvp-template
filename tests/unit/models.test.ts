import { describe, expect, it } from "vitest";
import {
  createNote,
  deleteNote,
  findNote,
  listNotes,
  updateNote,
} from "models/notes";
import { readSystemStatus } from "models/status";
import { FakeDatabase } from "tests/fakes/fake-database";

const draft = { title: "Idea", body: "text" };

describe("readSystemStatus", () => {
  it("builds the status with the given date", async () => {
    const row = {
      version: "18",
      max_connections: 100,
      opened_connections: 1,
    };
    const now = new Date("2026-01-01T00:00:00Z");
    await expect(
      readSystemStatus(new FakeDatabase([row]), now),
    ).resolves.toEqual({
      updated_at: now.toISOString(),
      dependencies: { database: row },
    });
  });

  it("fails with no rows", async () => {
    await expect(
      readSystemStatus(new FakeDatabase(), new Date()),
    ).rejects.toThrow("got 0 rows");
  });
});

describe("notes", () => {
  it("lists what the database returns", async () => {
    await expect(listNotes(new FakeDatabase([draft]))).resolves.toEqual([
      draft,
    ]);
  });

  it("creates, finds and updates using parameters", async () => {
    const database = new FakeDatabase([draft]);
    await createNote(database, draft);
    await findNote(database, "1");
    await updateNote(database, "1", draft);
    expect(database.queries.map((query) => query.params)).toEqual([
      ["Idea", "text"],
      ["1"],
      ["1", "Idea", "text"],
    ]);
  });

  it("fails if the insert returns no note", async () => {
    await expect(createNote(new FakeDatabase(), draft)).rejects.toThrow(
      "expected 1 note",
    );
  });

  it("tells whether the deleted note existed", async () => {
    await expect(deleteNote(new FakeDatabase([{}]), "1")).resolves.toBe(true);
    await expect(deleteNote(new FakeDatabase(), "1")).resolves.toBe(false);
  });
});
