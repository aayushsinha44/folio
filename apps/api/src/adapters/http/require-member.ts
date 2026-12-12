import { createMiddleware } from "hono/factory";
import { AppError } from "../../domain/app-error";
import type { BookEnv } from "./app-env";

/** Loads the book in the address. Someone who is not in it is told it does not exist. */
export const requireMember = createMiddleware<BookEnv>(async (c, next) => {
  const book = await c.var.container.books.findFor(c.var.user.id, c.req.param("bookId") ?? "");
  if (!book) throw new AppError("not_found", "This book does not exist.");

  c.set("book", book);
  await next();
});
