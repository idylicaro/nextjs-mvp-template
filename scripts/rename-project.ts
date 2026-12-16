export type ProjectFiles = {
  read(path: string): Promise<string>;
  write(path: string, content: string): Promise<void>;
};

export const RENAMED_FILES = [
  "package.json",
  "README.md",
  ".env.development",
  "infra/compose.yaml",
  "infra/pgadmin/servers.json",
  "app/layout.tsx",
  "app/page.tsx",
] as const;

const NAME_PATTERN = /^[a-z][a-z0-9-]*$/;

/**
 * Replaces the template name (project, database and port) in a file's text.
 *
 * Example: renameContent("mvp_template:5440", "shop", 5441); // "shop:5441"
 */
export function renameContent(
  content: string,
  name: string,
  port: number,
): string {
  return content
    .replaceAll("mvp-template", name)
    .replaceAll("mvp_template", name.replaceAll("-", "_"))
    .replaceAll("5440", String(port));
}

/**
 * Renames the whole template.
 *
 * Example: await renameProject(files, "my-shop", 5441);
 */
export async function renameProject(
  files: ProjectFiles,
  name: string,
  port: number,
): Promise<void> {
  assertProjectOptions(name, port);
  for (const path of RENAMED_FILES) {
    await files.write(path, renameContent(await files.read(path), name, port));
  }
}

function assertProjectOptions(name: string, port: number): void {
  if (!NAME_PATTERN.test(name)) {
    throw new Error(
      `Invalid name: got ${JSON.stringify(name)}, expected lowercase letters, numbers and hyphens`,
    );
  }
  if (!Number.isInteger(port) || port < 1024 || port > 65535) {
    throw new Error(
      `Invalid port: got ${port}, expected an integer from 1024 to 65535`,
    );
  }
}
