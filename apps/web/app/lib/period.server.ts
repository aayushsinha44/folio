import type { ExpensePage, Spending } from "@folio/shared";
import type { RouterContextProvider } from "react-router";
import { load } from "./api.server";
import { bookContext } from "./book";
import { filterNames } from "./search";
import { viewPeriod } from "./view-period";

type Context = Readonly<RouterContextProvider>;

/** The period being looked at, and one page of its expenses that match the filters. */
export async function loadExpenses(request: Request, context: Context) {
  const book = context.get(bookContext);
  const { view, query } = viewPeriod(request, context, book);
  const { searchParams } = new URL(request.url);
  for (const name of [...filterNames, "after"]) {
    const value = searchParams.get(name);
    if (value) query.set(name, value);
  }
  return { view, ...(await load<ExpensePage>(request, `/api/books/${book.id}/expenses?${query}`)) };
}

/** The period being looked at, and only what was spent in it. */
export async function loadSpending(request: Request, context: Context) {
  const book = context.get(bookContext);
  const { view, query } = viewPeriod(request, context, book);
  return { view, ...(await load<Spending>(request, `/api/books/${book.id}/expenses/spending?${query}`)) };
}
