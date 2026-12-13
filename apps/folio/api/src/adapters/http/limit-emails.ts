import { createMiddleware } from "hono/factory";
import { AppError } from "../../domain/app-error";
import type { AppEnv } from "./app-env";

/** Keeps anyone from using the app to send emails to many strangers. */
export const limitEmails = createMiddleware<AppEnv>(async (c, next) => {
  const { success } = await c.env.EMAIL_LIMIT.limit({ key: c.var.user.id });
  if (!success) throw new AppError("too_many", "You sent many invites. Wait a minute and try again.");
  await next();
});
