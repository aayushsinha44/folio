import { AppError } from "@foundry/api";

/**
 * A tool's answer, as JSON an agent can read. A refusal the user could act on (an `AppError`) is an
 * error result, not a crash, so the agent can tell the person what went wrong.
 */
export async function answer(run: () => Promise<unknown>) {
  try {
    const result = await run();
    return { content: [{ type: "text" as const, text: JSON.stringify(result ?? { ok: true }, null, 2) }] };
  } catch (error) {
    if (!(error instanceof AppError)) throw error;
    return { content: [{ type: "text" as const, text: error.message }], isError: true };
  }
}
