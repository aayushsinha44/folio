import { bookSettingsSchema, expenseImportSchema } from "@expense/shared";
import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import type { BookEnv } from "./app-env";

export const importRoutes = new Hono<BookEnv>()
  .post("/expenses", zValidator("json", expenseImportSchema), async (c) => {
    const { expenses } = c.req.valid("json");
    const { container, book, user } = c.var;
    return c.json(await container.importExpenses.execute(book.id, user.id, expenses));
  })
  .post("/settings", zValidator("json", bookSettingsSchema), async (c) => {
    await c.var.container.importSettings.execute(c.var.book, c.req.valid("json"));
    return c.body(null, 204);
  });
