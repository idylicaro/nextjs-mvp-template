import { schema, validate } from "infra/validation";

export type EnvSource = Record<string, string | undefined>;

const serverEnvSchema = schema.object({
  DATABASE_URL: schema.url({ protocol: /^postgres(ql)?$/ }),
});

export type ServerEnv = { databaseUrl: string };

/**
 * Reads and validates server variables. The error never shows the value, which is a secret.
 *
 * Example: readServerEnv(process.env).databaseUrl;
 */
export function readServerEnv(source: EnvSource): ServerEnv {
  const result = validate(serverEnvSchema, source);
  if (!result.ok) {
    throw new Error(
      `Invalid environment (values omitted), expected DATABASE_URL to be a Postgres URL\n${result.problems}`,
    );
  }
  return { databaseUrl: result.value.DATABASE_URL };
}
