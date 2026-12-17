import type { BetterAuthOptions } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { createSessionToken } from "./session-token";

type Options = {
  db: Parameters<typeof drizzleAdapter>[0];
  /** The app's tables, including `users`, `sessions`, `accounts` and `verifications`. */
  schema: Record<string, unknown>;
  baseURL: string;
  secret: string;
  google: { clientId: string; clientSecret: string };
  sessionDays: number;
};

/**
 * What every app's Better Auth has in common: Google sign-in, and sessions that are our own JWT,
 * one per device, that last `sessionDays`. Spread it, and add the app's own options.
 */
export const authOptions = ({ db, schema, baseURL, secret, google, sessionDays }: Options) =>
  ({
    baseURL,
    secret,
    database: drizzleAdapter(db, { provider: "sqlite", schema, usePlural: true }),
    socialProviders: { google: { ...google, prompt: "select_account" } },
    session: { expiresIn: sessionDays * 24 * 60 * 60, disableSessionRefresh: true },
    onAPIError: { errorURL: `${baseURL}/sign-in` },
    rateLimit: { enabled: true },
    advanced: { ipAddress: { ipAddressHeaders: ["cf-connecting-ip"] } },
    databaseHooks: {
      session: {
        create: {
          before: async (session) => ({
            data: { token: await createSessionToken(session, secret) },
          }),
        },
      },
    },
  }) satisfies BetterAuthOptions;
