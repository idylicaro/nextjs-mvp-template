import type { LogFields, Logger } from "infra/logger";

export class FakeLogger implements Logger {
  readonly errors: { event: string; fields: LogFields }[] = [];

  error(event: string, fields: LogFields): void {
    this.errors.push({ event, fields });
  }
}
