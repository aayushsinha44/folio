import type { ExpensePage, Spending } from "@folio/shared";
import { load } from "./api";
import { getBook } from "./book";
import { filterNames } from "./search";
import { viewPeriod } from "./view-period";

/** The period being looked at, and one page of its expenses that match the filters. */
export async function loadExpenses(request: Request, bookId: string) {
  const { view, query } = viewPeriod(request, await getBook(bookId));
  const { searchParams } = new URL(request.url);
  for (const name of [...filterNames, "after"]) {
    const value = searchParams.get(name);
    if (value) query.set(name, value);
  }
  return { view, ...(await load<ExpensePage>(`/api/books/${bookId}/expenses?${query}`)) };
}

/** The period being looked at, and only what was spent in it. */
export async function loadSpending(request: Request, bookId: string) {
  const { view, query } = viewPeriod(request, await getBook(bookId));
  return { view, ...(await load<Spending>(`/api/books/${bookId}/expenses/spending?${query}`)) };
}
