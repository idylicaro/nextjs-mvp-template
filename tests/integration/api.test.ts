import { describe, expect, it } from "vitest";
import { TEST_SERVER_URL } from "tests/test-server-url";

function call(path: string, method = "GET", body?: object): Promise<Response> {
  return fetch(`${TEST_SERVER_URL}${path}`, {
    method,
    body: body && JSON.stringify(body),
  });
}

describe("GET /api/v1/status", () => {
  it("reports the database version", async () => {
    const status = await (await call("/api/v1/status")).json();
    expect(status.dependencies.database.version).toMatch(/^18\./);
  });

  it("rejects other methods", async () => {
    expect((await call("/api/v1/status", "POST")).status).toBe(405);
  });
});

describe("/api/v1/notes", () => {
  it("creates, reads, updates and deletes a note", async () => {
    const draft = { title: "Idea", body: "text" };
    const created = await call("/api/v1/notes", "POST", draft);
    expect(created.status).toBe(201);
    const { id } = await created.json();
    const path = `/api/v1/notes/${id}`;

    await call(path, "PUT", { ...draft, title: "New" });
    await expect((await call(path)).json()).resolves.toMatchObject({
      title: "New",
    });
    await expect((await call("/api/v1/notes")).json()).resolves.toHaveLength(1);
    expect((await call(path, "DELETE")).status).toBe(204);
    expect((await call(path)).status).toBe(404);
  });

  it("rejects a note without a title", async () => {
    const response = await call("/api/v1/notes", "POST", { body: "x" });
    expect(response.status).toBe(400);
  });
});

describe("GET /", () => {
  it("renders the home page", async () => {
    expect(await (await call("/")).text()).toContain("/api/v1/status");
  });
});
