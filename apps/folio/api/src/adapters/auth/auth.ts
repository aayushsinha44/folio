import { authOptions } from "@foundry/auth";
import { betterAuth } from "better-auth";
import type { Db } from "../db/db";
import * as schema from "../db/schema";

type Options = {
  db: Db;
  baseURL: string;
  secret: string;
  google: { clientId: string; clientSecret: string };
  sessionDays: number;
  /** Welcomes a new user. `confirmUrl` is set if they still have to confirm their address. */
  welcome: (user: { name: string; email: string }, confirmUrl?: string) => Promise<void>;
};

export const createAuth = ({ welcome, ...options }: Options) => {
  const shared = authOptions({ ...options, schema });

  return betterAuth({
    ...shared,
    user: { additionalFields: { currency: { type: "string", required: false, input: false } } },
    emailAndPassword: { enabled: true },
    emailVerification: {
      sendOnSignUp: true,
      expiresIn: 7 * 24 * 60 * 60,
      sendVerificationEmail: ({ user, url }) => welcome(user, url),
    },
    databaseHooks: {
      ...shared.databaseHooks,
      user: {
        create: {
          // Google has already confirmed the address. Others are welcomed by the email above.
          after: async (user) => {
            if (user.emailVerified) await welcome(user);
          },
        },
      },
    },
  });
};
