import type { MigrationBuilder } from "node-pg-migrate";

export function up(pgm: MigrationBuilder): void {
  pgm.createTable("notes", {
    id: { type: "uuid", primaryKey: true, default: pgm.func("uuidv7()") },
    title: { type: "varchar(120)", notNull: true },
    body: { type: "text", notNull: true },
    created_at: {
      type: "timestamptz",
      notNull: true,
      default: pgm.func("now()"),
    },
  });
}
