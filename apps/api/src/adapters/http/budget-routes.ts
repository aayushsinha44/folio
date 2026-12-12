import { budgetSchema } from "@expense/shared";
import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import type { BookEnv } from "./app-env";

export const budgetRoutes = new Hono<BookEnv>()
  .put("/", zValidator("json", budgetSchema), async (c) => {
    await c.var.container.setBudget.execute(c.var.book.id, c.req.valid("json"));
    return c.body(null, 204);
  })
  .delete("/:targetId", async (c) => {
    await c.var.container.budgets.remove(c.var.book.id, c.req.param("targetId"));
    return c.body(null, 204);
  });
