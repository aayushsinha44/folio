import { Hono } from "hono";
import { csrf } from "hono/csrf";
import { createContainer } from "../../container";
import type { AppEnv } from "./app-env";
import { channelRoutes } from "./channel-routes";
import { mediaRoutes } from "./media-routes";
import { postRoutes } from "./post-routes";
import { publicRoutes } from "./public-routes";
import { requireUser } from "./require-user";

export const apiRoutes = new Hono<AppEnv>()
  // Browsers send cookies along with forms posted from other sites.
  .use(csrf())
  .use(async (c, next) => {
    c.set("container", await createContainer(c.env, new URL(c.req.url).origin));
    await next();
  })
  .on(["GET", "POST"], "/auth/*", (c) => c.var.container.auth.handler(c.req.raw))
  .route("/public", publicRoutes)
  .use(requireUser)
  .get("/me", (c) => c.json(c.var.user))
  .route("/channels", channelRoutes)
  .route("/media", mediaRoutes)
  .route("/posts", postRoutes);
