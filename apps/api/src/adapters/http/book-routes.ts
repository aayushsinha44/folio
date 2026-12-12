import { dateRangeSchema, newBookSchema } from "@expense/shared";
import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import type { AppEnv, BookEnv } from "./app-env";
import { expenseRoutes } from "./expense-routes";
import { bookInviteRoutes } from "./invite-routes";
import { requireMember } from "./require-member";

const oneBook = new Hono<BookEnv>()
  .use(requireMember)
  .get("/", async (c) => c.json(await c.var.container.getBookDetails.execute(c.var.book)))
  .get("/report", zValidator("query", dateRangeSchema), async (c) =>
    c.json(await c.var.container.getReport.execute(c.var.book.id, c.req.valid("query"))),
  )
  .route("/expenses", expenseRoutes)
  .route("/invites", bookInviteRoutes);

export const bookRoutes = new Hono<AppEnv>()
  .get("/", async (c) => c.json(await c.var.container.books.listFor(c.var.user.id)))
  .post("/", zValidator("json", newBookSchema), async (c) =>
    c.json(await c.var.container.createBook.execute(c.var.user.id, c.req.valid("json")), 201),
  )
  .route("/:bookId", oneBook);
