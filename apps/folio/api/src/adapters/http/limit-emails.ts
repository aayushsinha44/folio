import { AppError } from "@foundry/api";
import { createMiddleware } from "hono/factory";
import type { AppEnv } from "./app-env";

/** Keeps anyone from using the app to send emails to many strangers, through the UI or an agent. */
export async function checkEmailLimit(env: Env, userId: string) {
  const { success } = await env.EMAIL_LIMIT.limit({ key: userId });
  if (!success) throw new AppError("too_many", "You sent many invites. Wait a minute and try again.");
}

export const limitEmails = createMiddleware<AppEnv>(async (c, next) => {
  await checkEmailLimit(c.env, c.var.user.id);
  await next();
});
