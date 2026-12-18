import { agentRoutes, consentRoutes } from "@foundry/mcp";
import { type Context, Hono } from "hono";
import { csrf } from "hono/csrf";
import { createContainer } from "../../container";
import type { AppEnv } from "./app-env";
import { bookRoutes } from "./book-routes";
import { inviteRoutes } from "./invite-routes";
import { requireUser } from "./require-user";
import { userRoutes } from "./user-routes";

/** The signed-in user, for the MCP routes, which do not know Folio's context. */
const userIdOf = (c: Context) => (c as Context<AppEnv>).var.user.id;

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
  // The /authorize page asks here before an agent gets into the user's account.
  .route("/oauth/authorize", consentRoutes(userIdOf))
  .route("/agents", agentRoutes(userIdOf))
  .route("/books", bookRoutes)
  .route("/invites", inviteRoutes);
