import type { Connection } from "infra/database";

export class FakeConnection implements Connection {
  readonly statements: string[] = [];
  closed = false;

  async query<Row extends object>(text: string): Promise<Row[]> {
    this.statements.push(text);
    return [];
  }

  async close(): Promise<void> {
    this.closed = true;
  }
}
