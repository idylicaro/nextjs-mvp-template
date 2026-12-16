import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import { describe, expect, it } from "vitest";
import { ProjectIntro } from "interface/components/ProjectIntro";
import {
  RENAMED_FILES,
  renameContent,
  renameProject,
} from "scripts/rename-project";
import { FakeProjectFiles } from "tests/fakes/fake-project-files";
import { FakeConnection } from "tests/fakes/fake-connection";
import { parseTestDatabaseUrl, resetTestDatabase } from "tests/test-database";

describe("ProjectIntro", () => {
  it("shows the project name", () => {
    const html = renderToStaticMarkup(
      createElement(ProjectIntro, { name: "shop" }),
    );
    expect(html).toContain("<h1>shop</h1>");
  });
});

describe("renameProject", () => {
  it("replaces name, database and port", () => {
    expect(renameContent("mvp-template mvp_template 5440", "a-b", 5441)).toBe(
      "a-b a_b 5441",
    );
  });

  it("rewrites every listed file", async () => {
    const files = new FakeProjectFiles();
    await renameProject(files, "shop", 5441);
    expect([...files.written.keys()]).toEqual([...RENAMED_FILES]);
  });

  it("writes nothing with an invalid name or port", async () => {
    const files = new FakeProjectFiles();
    await expect(renameProject(files, "My Shop", 5441)).rejects.toThrow(
      "Invalid name",
    );
    await expect(renameProject(files, "shop", 80)).rejects.toThrow(
      "Invalid port",
    );
    expect(files.written.size).toBe(0);
  });
});

describe("test database", () => {
  it("rejects a database without the _test suffix", async () => {
    const connection = new FakeConnection();
    const reset = resetTestDatabase(
      "postgres://u:p@localhost/app",
      async () => connection,
    );
    await expect(reset).rejects.toThrow("_test");
    expect(connection.statements).toHaveLength(0);
  });

  it("extracts the name and maintenance URL", () => {
    expect(parseTestDatabaseUrl("postgres://u:p@localhost/app_test")).toEqual({
      name: "app_test",
      maintenanceUrl: "postgres://u:p@localhost/postgres",
    });
  });
});
