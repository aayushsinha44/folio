import { Hono } from "hono";
import { createContainer } from "../../container";
import type { AppEnv } from "./app-env";
import { bookRoutes } from "./book-routes";
import { inviteRoutes } from "./invite-routes";
import { requireUser } from "./require-user";

export const apiRoutes = new Hono<AppEnv>()
  .use(async (c, next) => {
    c.set("container", await createContainer(c.env, new URL(c.req.url).origin));
    await next();
  })
  .on(["GET", "POST"], "/auth/*", (c) => c.var.container.auth.handler(c.req.raw))
  .use(requireUser)
  .get("/me", (c) => c.json(c.var.user))
  .route("/books", bookRoutes)
  .route("/invites", inviteRoutes);
