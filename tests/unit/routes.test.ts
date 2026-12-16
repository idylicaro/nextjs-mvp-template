import { describe, expect, it } from "vitest";
import { schema } from "infra/validation";
import { errorResponse, readBody } from "routes/http";
import { createNoteRoute } from "routes/note-route";
import { createNotesRoute } from "routes/notes-route";
import { createStatusRoute } from "routes/status-route";
import {
  FakeDatabase,
  UnavailableFakeDatabase,
} from "tests/fakes/fake-database";
import { FakeLogger } from "tests/fakes/fake-logger";

const logger = new FakeLogger();
const uuid = "01890000-0000-7000-8000-000000000000";

function send(body: string): Request {
  return new Request("http://test", { method: "POST", body });
}

function contextFor(id: string) {
  return { params: Promise.resolve({ id }) };
}

describe("http", () => {
  it("builds the error response", async () => {
    const response = errorResponse(404, "x");
    expect(response.status).toBe(404);
    await expect(response.json()).resolves.toEqual({ error: "x" });
  });

  it("treats a non-JSON body as invalid", async () => {
    await expect(readBody(send("{"), schema.object({}))).resolves.toMatchObject(
      { ok: false },
    );
  });
});

describe("routes with the database down", () => {
  it("responds 503 and logs the reason", async () => {
    const failures = new FakeLogger();
    const route = createStatusRoute(new UnavailableFakeDatabase(), failures);
    expect((await route.GET()).status).toBe(503);
    expect(failures.errors[0]?.fields.reason).toBe("connect ECONNREFUSED");
  });
});

describe("notes route", () => {
  it("does not query the database with an invalid body", async () => {
    const database = new FakeDatabase();
    const response = await createNotesRoute(database, logger).POST(
      send('{"title":" "}'),
    );
    expect(response.status).toBe(400);
    expect(database.queries).toHaveLength(0);
  });
});

describe("note route", () => {
  it("responds 404 for a non-UUID id", async () => {
    const database = new FakeDatabase();
    const route = createNoteRoute(database, logger);
    const response = await route.GET(send("{}"), contextFor("abc"));
    expect(response.status).toBe(404);
    expect(database.queries).toHaveLength(0);
  });

  it("responds 404 when the note does not exist", async () => {
    const route = createNoteRoute(new FakeDatabase(), logger);
    const response = await route.DELETE(send("{}"), contextFor(uuid));
    expect(response.status).toBe(404);
  });
});
