import { z } from "zod";

// The only place that imports Zod. The rest of the project uses `schema` and `validate`.
export { z as schema };

export type Validation<Value> =
  { ok: true; value: Value } | { ok: false; problems: string };

/**
 * Validates an unknown value and returns a typed result, without throwing.
 *
 * Example: const result = validate(schema.string(), input);
 */
export function validate<Value>(
  expected: z.ZodType<Value>,
  input: unknown,
): Validation<Value> {
  const result = expected.safeParse(input);
  if (result.success) return { ok: true, value: result.data };
  return { ok: false, problems: z.prettifyError(result.error) };
}
