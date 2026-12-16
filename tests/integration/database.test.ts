import { describe, expect, it } from "vitest";
import { createDatabase } from "infra/database";

process.loadEnvFile(".env.development");

const database = createDatabase({
  DATABASE_URL: process.env.TEST_DATABASE_URL,
});

describe("transaction", () => {
  it("writes nothing when the work fails", async () => {
    const failing = database.transaction(async (session) => {
      await session.query(
        "INSERT INTO notes (title, body) VALUES ('rollback', '');",
      );
      throw new Error("boom");
    });
    await expect(failing).rejects.toThrow("boom");
    await expect(
      database.query("SELECT 1 FROM notes WHERE title = 'rollback';"),
    ).resolves.toEqual([]);
  });
});
