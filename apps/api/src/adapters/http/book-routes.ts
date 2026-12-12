import { bookChangesSchema, dateRangeSchema, newBookSchema } from "@expense/shared";
import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import type { AppEnv, BookEnv } from "./app-env";
import { budgetRoutes } from "./budget-routes";
import { expenseRoutes } from "./expense-routes";
import { importRoutes } from "./import-routes";
import { personRoutes } from "./person-routes";
import { requireMember } from "./require-member";

const oneBook = new Hono<BookEnv>()
  .use(requireMember)
  .get("/", async (c) => c.json(await c.var.container.getBookDetails.execute(c.var.book)))
  .put("/", zValidator("json", bookChangesSchema), async (c) => {
    await c.var.container.books.update(c.var.book.id, c.req.valid("json"));
    return c.body(null, 204);
  })
  .delete("/", async (c) => {
    await c.var.container.deleteBook.execute(c.var.book);
    return c.body(null, 204);
  })
  .get("/report", zValidator("query", dateRangeSchema), async (c) =>
    c.json(await c.var.container.getReport.execute(c.var.book.id, c.req.valid("query"))),
  )
  .route("/budgets", budgetRoutes)
  .route("/expenses", expenseRoutes)
  .route("/import", importRoutes)
  .route("/people", personRoutes);

export const bookRoutes = new Hono<AppEnv>()
  .get("/", async (c) => c.json(await c.var.container.books.listFor(c.var.user.id)))
  .post("/", zValidator("json", newBookSchema), async (c) =>
    c.json(await c.var.container.createBook.execute(c.var.user, c.req.valid("json")), 201),
  )
  .route("/:bookId", oneBook);
