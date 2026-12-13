import { Hono } from "hono";
import { csrf } from "hono/csrf";
import { createContainer } from "../../container";
import type { AppEnv } from "./app-env";
import { bookRoutes } from "./book-routes";
import { inviteRoutes } from "./invite-routes";
import { requireUser } from "./require-user";
import { userRoutes } from "./user-routes";

export const apiRoutes = new Hono<AppEnv>()
  // Browsers send cookies along with forms posted from other sites.
  .use(csrf())
  .use(async (c, next) => {
    c.set("container", await createContainer(c.env, new URL(c.req.url).origin));
    await next();
  })
  .on(["GET", "POST"], "/auth/*", (c) => c.var.container.auth.handler(c.req.raw))
  .use(requireUser)
  .route("/me", userRoutes)
  .route("/books", bookRoutes)
  .route("/invites", inviteRoutes);
