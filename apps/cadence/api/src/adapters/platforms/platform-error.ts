import { PublishError } from "../../application/ports/publisher";

type Body = {
  error?: string | { message?: string; code?: number; errors?: { reason?: string }[] };
  error_description?: string;
};

/** Turns a platform's refusal into a `PublishError`: revoked access, worth retrying, or failed for good. */
export async function platformError(response: Response, platform: string) {
  const text = await response.text();
  console.error(platform, response.url, response.status, text);
  const body = (() => {
    try {
      return JSON.parse(text) as Body;
    } catch {
      return {} as Body;
    }
  })();
  const error = typeof body.error === "object" ? body.error : undefined;
  const message = error?.message ?? body.error_description ?? (typeof body.error === "string" ? body.error : text.slice(0, 200));

  // Google says invalid_grant for a refresh token it no longer accepts, and Meta's code 190 is an invalid token.
  if (response.status === 401 || error?.code === 190 || body.error === "invalid_grant") {
    return new PublishError("revoked", `${platform} no longer lets Cadence post to this channel. Link it again on the Channels page.`);
  }
  if (error?.errors?.some(({ reason }) => reason === "quotaExceeded")) {
    return new PublishError("retry", `${platform}'s daily upload limit is used up. Cadence tries again later.`);
  }
  if (response.status === 429 || response.status >= 500) {
    return new PublishError("retry", `${platform} did not answer (${message}). Cadence tries again.`);
  }
  return new PublishError("failed", `${platform} refused the post: ${message}`);
}

/** The answer, or a `PublishError` saying why the platform refused. */
export async function answerOf<T>(response: Response, platform: string): Promise<T> {
  if (!response.ok) throw await platformError(response, platform);
  return response.json<T>();
}
