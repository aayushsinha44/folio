import { emailChoicesSchema, inviteEmailSchema, newPersonSchema } from "@folio/shared";
import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import type { BookEnv } from "./app-env";
import { limitEmails } from "./limit-emails";

export const personRoutes = new Hono<BookEnv>()
  // The signed-in person's own choices.
  .put("/me/emails", zValidator("json", emailChoicesSchema), async (c) => {
    await c.var.container.people.setEmailChoices(c.var.book.personId, c.req.valid("json"));
    return c.body(null, 204);
  })
  .post("/", zValidator("json", newPersonSchema), async (c) => {
    await c.var.container.people.add(c.var.book.id, [c.req.valid("json").name]);
    return c.body(null, 204);
  })
  .delete("/:personId", async (c) => {
    await c.var.container.removePerson.execute(c.var.book.id, c.req.param("personId"));
    return c.body(null, 204);
  })
  .put("/:personId/invite", async (c) => {
    const { container, book } = c.var;
    await container.people.setInvite(book.id, c.req.param("personId"), crypto.randomUUID());
    return c.body(null, 204);
  })
  .post("/:personId/invite/email", zValidator("json", inviteEmailSchema), limitEmails, async (c) => {
    const { container, user, book } = c.var;
    await container.emailInvite.execute(user, book, c.req.param("personId"), c.req.valid("json").email);
    return c.body(null, 204);
  })
  .delete("/:personId/invite", async (c) => {
    await c.var.container.people.setInvite(c.var.book.id, c.req.param("personId"), null);
    return c.body(null, 204);
  });
