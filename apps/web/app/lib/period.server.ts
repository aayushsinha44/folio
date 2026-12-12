import type { Expense } from "@expense/shared";
import type { RouterContextProvider } from "react-router";
import { load } from "./api.server";
import { bookContext } from "./book";
import { viewPeriod } from "./view-period";

/** The period being looked at, and its expenses. */
export async function loadPeriod(request: Request, context: Readonly<RouterContextProvider>) {
  const book = context.get(bookContext);
  const { view, query } = viewPeriod(request, context, book);
  return { view, expenses: await load<Expense[]>(request, `/api/books/${book.id}/expenses?${query}`) };
}
