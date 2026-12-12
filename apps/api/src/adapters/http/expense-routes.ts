import { dateRangeSchema, expenseQuerySchema, expenseSchema } from "@folio/shared";
import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import { AppError } from "../../domain/app-error";
import type { BookEnv } from "./app-env";

const validExpense = zValidator("json", expenseSchema);

export const expenseRoutes = new Hono<BookEnv>()
  .get("/", zValidator("query", expenseQuerySchema), async (c) =>
    c.json(await c.var.container.listExpenses.execute(c.var.book.id, c.req.valid("query"))),
  )
  .get("/all", async (c) => c.json(await c.var.container.expenses.list(c.var.book.id, {})))
  .get("/spending", zValidator("query", dateRangeSchema), async (c) =>
    c.json(await c.var.container.expenses.spending(c.var.book.id, c.req.valid("query"))),
  )
  .post("/", validExpense, async (c) => {
    const target = { bookId: c.var.book.id, userId: c.var.user.id };
    return c.json(await c.var.container.saveExpense.execute(target, c.req.valid("json")), 201);
  })
  .get("/:expenseId", async (c) => {
    const expense = await c.var.container.expenses.find(c.var.book.id, c.req.param("expenseId"));
    if (!expense) throw new AppError("not_found", "This expense no longer exists.");
    return c.json(expense);
  })
  .put("/:expenseId", validExpense, async (c) => {
    const expenseId = c.req.param("expenseId");
    const target = { bookId: c.var.book.id, userId: c.var.user.id, expenseId };
    return c.json(await c.var.container.saveExpense.execute(target, c.req.valid("json")));
  })
  .delete("/:expenseId", async (c) => {
    await c.var.container.expenses.remove(c.var.book.id, c.req.param("expenseId"));
    return c.body(null, 204);
  });
