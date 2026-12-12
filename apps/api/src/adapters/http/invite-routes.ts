import { type InvitePreview, inviteSchema } from "@expense/shared";
import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import { assertUsable, createLink } from "../../domain/invite";
import type { AppEnv, BookEnv } from "./app-env";

/** For people in the book, who manage its invites. */
export const bookInviteRoutes = new Hono<BookEnv>()
  .post("/", zValidator("json", inviteSchema), async (c) => {
    const { name } = c.req.valid("json");
    await c.var.container.invitePerson.execute(c.var.book.id, c.var.user.id, name);
    return c.body(null, 204);
  })
  .post("/:inviteId/new-link", async (c) => {
    const { container, book } = c.var;
    await container.invites.changeLink(book.id, c.req.param("inviteId"), createLink());
    return c.body(null, 204);
  })
  .delete("/:inviteId", async (c) => {
    await c.var.container.cancelInvite.execute(c.var.book.id, c.req.param("inviteId"));
    return c.body(null, 204);
  });

/** For the person who opened an invite link. */
export const inviteRoutes = new Hono<AppEnv>()
  .get("/:token", async (c) => {
    const invite = await c.var.container.invites.findByToken(c.req.param("token"));
    const { bookName, name } = assertUsable(invite);
    return c.json<InvitePreview>({ bookName, name });
  })
  .post("/:token/accept", async (c) =>
    c.json(await c.var.container.acceptInvite.execute(c.req.param("token"), c.var.user.id)),
  );
