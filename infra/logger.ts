export type LogFields = Record<string, string | number | boolean>;

export type Logger = {
  error(event: string, fields: LogFields): void;
};

/**
 * Creates a logger that writes one JSON line per event.
 *
 * Example: createJsonLogger(console.error).error("status_failed", { reason });
 */
export function createJsonLogger(writeLine: (line: string) => void): Logger {
  return {
    error(event: string, fields: LogFields): void {
      writeLine(JSON.stringify({ level: "error", event, ...fields }));
    },
  };
}
