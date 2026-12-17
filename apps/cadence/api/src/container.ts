import { CloudflareEmailSender } from "@foundry/email";
import { createAuth } from "./adapters/auth/auth";
import { createDb } from "./adapters/db/db";
import { welcomeEmail } from "./adapters/email/welcome";

/** Builds everything a request needs. `origin` is the address the user sees. */
export async function createContainer(env: Env, origin: string) {
  const [secret, clientId, clientSecret] = await Promise.all([
    env.BETTER_AUTH_SECRET.get(),
    env.GOOGLE_CLIENT_ID.get(),
    env.GOOGLE_CLIENT_SECRET.get(),
  ]);
  const emails = new CloudflareEmailSender(env.EMAIL, env.EMAIL_FROM, "Cadence");

  return {
    auth: createAuth({
      db: createDb(env.DB),
      baseURL: origin,
      secret,
      google: { clientId, clientSecret },
      sessionDays: env.SESSION_DAYS,
      // Signing up must work even when the email does not.
      welcome: ({ name, email }, confirmUrl) =>
        welcomeEmail({ appUrl: origin, name, confirmUrl })
          .then((welcome) => emails.send(email, welcome))
          .catch(console.error),
    }),
  };
}

export type Container = Awaited<ReturnType<typeof createContainer>>;
