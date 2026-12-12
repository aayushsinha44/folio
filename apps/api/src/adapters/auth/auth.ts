import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import type { Db } from "../db/db";
import * as schema from "../db/schema";
import { createSessionToken } from "./session-token";

type Options = {
  db: Db;
  baseURL: string;
  secret: string;
  google: { clientId: string; clientSecret: string };
  sessionDays: number;
};

export const createAuth = ({ db, baseURL, secret, google, sessionDays }: Options) =>
  betterAuth({
    baseURL,
    secret,
    database: drizzleAdapter(db, { provider: "sqlite", schema, usePlural: true }),
    socialProviders: { google: { ...google, prompt: "select_account" } },
    user: { additionalFields: { currency: { type: "string", required: false, input: false } } },
    emailAndPassword: { enabled: true },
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
  });
