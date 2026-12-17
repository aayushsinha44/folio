import { createAuth } from "./adapters/auth/auth";
import { createDb } from "./adapters/db/db";

/** Builds everything a request needs. `origin` is the address the user sees. */
export async function createContainer(env: Env, origin: string) {
  const [secret, clientId, clientSecret] = await Promise.all([
    env.BETTER_AUTH_SECRET.get(),
    env.GOOGLE_CLIENT_ID.get(),
    env.GOOGLE_CLIENT_SECRET.get(),
  ]);

  return {
    auth: createAuth({
      db: createDb(env.DB),
      baseURL: origin,
      secret,
      google: { clientId, clientSecret },
      sessionDays: env.SESSION_DAYS,
    }),
  };
}

export type Container = Awaited<ReturnType<typeof createContainer>>;
