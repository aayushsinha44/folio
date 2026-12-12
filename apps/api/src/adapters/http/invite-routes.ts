import type { InvitePreview } from "@expense/shared";
import { Hono } from "hono";
import type { AppEnv } from "./app-env";

/** For someone who opened an invite link. */
export const inviteRoutes = new Hono<AppEnv>()
  .get("/:token", async (c) => {
    const { bookName, name } = await c.var.container.getInvite.execute(c.req.param("token"));
    return c.json<InvitePreview>({ bookName, name });
  })
  .post("/:token/join", async (c) => {
    await c.var.container.joinBook.execute(c.req.param("token"), c.var.user.id);
    return c.body(null, 204);
  });
