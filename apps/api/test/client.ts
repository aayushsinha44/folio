import { readdirSync, readFileSync } from "node:fs";
import { getPlatformProxy } from "wrangler";
import app from "../src/index";

const origin = "http://localhost";
const secret = (value: string) => ({ get: async () => value });

/** Calls the API against an empty, migrated database. Nothing is saved to disk. */
export async function createClient() {
  const platform = await getPlatformProxy<Env>({ persist: false });
  const env = {
    ...platform.env,
    BETTER_AUTH_SECRET: secret("test-secret-that-is-32-characters-long"),
    GOOGLE_CLIENT_ID: secret("test-client-id"),
    GOOGLE_CLIENT_SECRET: secret("test-client-secret"),
  };

  for (const file of readdirSync("migrations").filter((name) => name.endsWith(".sql")).sort()) {
    const statements = readFileSync(`migrations/${file}`, "utf8").split("--> statement-breakpoint");
    await env.DB.batch(statements.map((statement) => env.DB.prepare(statement)));
  }

  const request = (path: string, { body, cookie = "" }: { body?: object; cookie?: string } = {}) =>
    app.request(
      `${origin}${path}`,
      {
        method: body ? "POST" : "GET",
        headers: { "Content-Type": "application/json", Origin: origin, Cookie: cookie },
        body: body && JSON.stringify(body),
      },
      env,
    );

  return { request, db: env.DB, dispose: platform.dispose };
}

/** The cookies a browser would send back after this response. */
export const cookiesFrom = (response: Response) =>
  response.headers
    .getSetCookie()
    .map((cookie) => cookie.split(";")[0])
    .join("; ");
