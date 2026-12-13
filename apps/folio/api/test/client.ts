import { readdirSync, readFileSync } from "node:fs";
import { getPlatformProxy } from "wrangler";
import { app } from "../src/app";

const origin = "http://localhost";
const secret = (value: string) => ({ get: async () => value });

/** Calls the API against an empty, migrated database. Nothing is saved to disk. */
export async function createClient() {
  const sent: { to: string; subject: string; html: string; text: string }[] = [];
  const send = async (email: (typeof sent)[number]) => void sent.push(email);
  const requests: AnalyticsEngineDataPoint[] = [];
  const events: AnalyticsEngineDataPoint[] = [];
  const platform = await getPlatformProxy<Env>({ persist: false });
  const env = {
    ...platform.env,
    BETTER_AUTH_SECRET: secret("test-secret-that-is-32-characters-long"),
    GOOGLE_CLIENT_ID: secret("test-client-id"),
    GOOGLE_CLIENT_SECRET: secret("test-client-secret"),
    REQUESTS: { writeDataPoint: (point: AnalyticsEngineDataPoint) => void requests.push(point) },
    EVENTS: { writeDataPoint: (point: AnalyticsEngineDataPoint) => void events.push(point) },
    EMAIL: { send },
    EMAIL_LIMIT: { limit: async () => ({ success: true }) },
  } as unknown as Env;

  for (const file of readdirSync("migrations").filter((name) => name.endsWith(".sql")).sort()) {
    const statements = readFileSync(`migrations/${file}`, "utf8").split("--> statement-breakpoint");
    await env.DB.batch(statements.map((statement) => env.DB.prepare(statement)));
  }

  let calls = 0;
  type Options = { method?: string; body?: object; cookie?: string };

  const request = (path: string, { method, body, cookie = "" }: Options = {}) =>
    app.request(
      `${origin}${path}`,
      {
        method: method ?? (body ? "POST" : "GET"),
        headers: {
          "Content-Type": "application/json",
          Origin: origin,
          Cookie: cookie,
          // A new address each time, so tests do not hit the login rate limit.
          "CF-Connecting-IP": `10.0.0.${++calls % 250}`,
        },
        body: body && JSON.stringify(body),
      },
      env,
    );

  /** Creates a user and returns a function that makes requests as them. */
  const signUp = async (name: string) => {
    const body = { name, email: `${name.toLowerCase()}@example.com`, password: "correct-horse" };
    const cookie = cookiesFrom(await request("/api/auth/sign-up/email", { body }));
    return (path: string, options: Options = {}) => request(path, { ...options, cookie });
  };

  const restoreEmail = () => Object.assign(env.EMAIL, { send });

  return { request, signUp, env, sent, requests, events, restoreEmail, db: env.DB, dispose: platform.dispose };
}

/** The cookies a browser would send back after this response. */
export const cookiesFrom = (response: Response) =>
  response.headers
    .getSetCookie()
    .map((cookie) => cookie.split(";")[0])
    .join("; ");
