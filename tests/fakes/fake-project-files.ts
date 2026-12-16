import type { ProjectFiles } from "scripts/rename-project";

export class FakeProjectFiles implements ProjectFiles {
  readonly written = new Map<string, string>();

  async read(): Promise<string> {
    return "mvp-template mvp_template 5440";
  }

  async write(path: string, content: string): Promise<void> {
    this.written.set(path, content);
  }
}
