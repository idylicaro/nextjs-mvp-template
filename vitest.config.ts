import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const FOLDERS = ["infra", "interface", "models", "routes", "scripts", "tests"];

const alias = Object.fromEntries(
  FOLDERS.map((folder) => [
    folder,
    fileURLToPath(new URL(`./${folder}`, import.meta.url)),
  ]),
);

export default defineConfig({
  resolve: { alias },
  test: {
    projects: [
      {
        extends: true,
        test: { name: "unit", include: ["tests/unit/**/*.test.{ts,tsx}"] },
      },
      {
        extends: true,
        test: {
          name: "integration",
          include: ["tests/integration/**/*.test.ts"],
          globalSetup: ["tests/orchestrator.ts"],
          // Integration tests share the same server and database.
          fileParallelism: false,
        },
      },
    ],
  },
});
