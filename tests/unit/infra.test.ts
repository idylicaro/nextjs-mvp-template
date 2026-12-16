import { describe, expect, it } from "vitest";
import { createDatabase } from "infra/database";
import { readServerEnv } from "infra/env";
import { createJsonLogger } from "infra/logger";
import { schema, validate } from "infra/validation";
import { FakeConnection } from "tests/fakes/fake-connection";

const env = { DATABASE_URL: "postgres://user:secret@localhost:5440/app" };

describe("readServerEnv", () => {
  it("accepts a Postgres URL", () => {
    expect(readServerEnv(env).databaseUrl).toBe(env.DATABASE_URL);
  });

  it("rejects another protocol without showing the value", () => {
    const read = () => readServerEnv({ DATABASE_URL: "http://secret@host" });
    expect(read).toThrow(/DATABASE_URL/);
    expect(read).not.toThrow(/secret/);
  });
});

describe("validate", () => {
  it("returns the value or the problems", () => {
    expect(validate(schema.string(), "a")).toEqual({ ok: true, value: "a" });
    expect(validate(schema.string(), 1)).toMatchObject({ ok: false });
  });
});

describe("createJsonLogger", () => {
  it("writes one JSON line", () => {
    const lines: string[] = [];
    createJsonLogger((line) => lines.push(line)).error("failed", { code: 1 });
    expect(JSON.parse(lines[0]!)).toEqual({
      level: "error",
      event: "failed",
      code: 1,
    });
  });
});

describe("createDatabase", () => {
  it("closes the connection after the query", async () => {
    const connection = new FakeConnection();
    await createDatabase(env, async () => connection).query("SELECT 1");
    expect(connection.closed).toBe(true);
  });

  it("commits a successful transaction", async () => {
    const connection = new FakeConnection();
    const database = createDatabase(env, async () => connection);
    await database.transaction((session) => session.query("INSERT"));
    expect(connection.statements).toEqual(["BEGIN", "INSERT", "COMMIT"]);
  });

  it("rolls back a failing transaction", async () => {
    const connection = new FakeConnection();
    const database = createDatabase(env, async () => connection);
    const failing = database.transaction(async () => {
      throw new Error("boom");
    });
    await expect(failing).rejects.toThrow("boom");
    expect(connection.statements).toEqual(["BEGIN", "ROLLBACK"]);
    expect(connection.closed).toBe(true);
  });
});
