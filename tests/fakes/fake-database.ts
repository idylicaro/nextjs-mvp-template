import type { Database, Queryable } from "infra/database";

export class FakeDatabase implements Database {
  readonly queries: { text: string; params: readonly unknown[] }[] = [];

  constructor(private readonly rowsToReturn: object[] = []) {}

  async query<Row extends object>(
    text: string,
    params: readonly unknown[] = [],
  ): Promise<Row[]> {
    this.queries.push({ text, params });
    return this.rowsToReturn as Row[];
  }

  transaction<Result>(
    work: (session: Queryable) => Promise<Result>,
  ): Promise<Result> {
    return work(this);
  }
}

export class UnavailableFakeDatabase extends FakeDatabase {
  override async query<Row extends object>(): Promise<Row[]> {
    throw new Error("connect ECONNREFUSED");
  }
}
