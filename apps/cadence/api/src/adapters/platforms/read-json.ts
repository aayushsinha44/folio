import { AppError } from "@foundry/api";

/** The answer of a platform's API, or a message the user can act on when it refused. */
export async function readJson<T>(response: Response, failure: string): Promise<T> {
  if (response.ok) return response.json<T>();
  console.error(response.url, response.status, await response.text());
  throw new AppError("unavailable", failure);
}
