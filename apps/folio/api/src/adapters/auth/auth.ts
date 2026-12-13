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
  /** Called for each new user, however they signed up. */
  signedUp: () => void;
  /** Welcomes a new user. `confirmUrl` is set if they still have to confirm their address. */
  welcome: (user: { name: string; email: string }, confirmUrl?: string) => Promise<void>;
};

export const createAuth = ({ db, baseURL, secret, google, sessionDays, signedUp, welcome }: Options) =>
  betterAuth({
    baseURL,
    secret,
    database: drizzleAdapter(db, { provider: "sqlite", schema, usePlural: true }),
    socialProviders: { google: { ...google, prompt: "select_account" } },
    user: { additionalFields: { currency: { type: "string", required: false, input: false } } },
    emailAndPassword: { enabled: true },
    emailVerification: {
      sendOnSignUp: true,
      expiresIn: 7 * 24 * 60 * 60,
      sendVerificationEmail: ({ user, url }) => welcome(user, url),
    },
    session: { expiresIn: sessionDays * 24 * 60 * 60, disableSessionRefresh: true },
    onAPIError: { errorURL: `${baseURL}/sign-in` },
    rateLimit: { enabled: true },
    advanced: { ipAddress: { ipAddressHeaders: ["cf-connecting-ip"] } },
    databaseHooks: {
      user: {
        create: {
          // Google has already confirmed the address. Others are welcomed by the email above.
          after: async (user) => {
            signedUp();
            if (user.emailVerified) await welcome(user);
          },
        },
      },
      session: {
        create: {
          before: async (session) => ({
            data: { token: await createSessionToken(session, secret) },
          }),
        },
      },
    },
  });
