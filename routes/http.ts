import type { Logger } from "infra/logger";
import { validate, type schema, type Validation } from "infra/validation";

/**
 * Builds the error response in the single API format.
 *
 * Example: return errorResponse(404, "Note not found");
 */
export function errorResponse(status: number, error: string): Response {
  return Response.json({ error }, { status });
}

/**
 * Runs the route and turns an unexpected failure into a logged 503.
 *
 * Example: return guardRoute(logger, "notes_list_failed", async () => ...);
 */
export async function guardRoute(
  logger: Logger,
  event: string,
  respond: () => Promise<Response>,
): Promise<Response> {
  try {
    return await respond();
  } catch (error: unknown) {
    const reason = error instanceof Error ? error.message : String(error);
    logger.error(event, { reason });
    return errorResponse(503, "Service unavailable");
  }
}

/**
 * Reads and validates the JSON body. A non-JSON body becomes a validation problem.
 *
 * Example: const draft = await readBody(request, noteDraftSchema);
 */
export async function readBody<Value>(
  request: Request,
  expected: schema.ZodType<Value>,
): Promise<Validation<Value>> {
  const body: unknown = await request.json().catch(() => undefined);
  return validate(expected, body);
}
