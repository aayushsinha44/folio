import { type BookDetails, periodAt } from "@folio/shared";
import { today } from "./today";

/** The part of the book being looked at: the period around `?date=`, or the current one. */
export function viewPeriod(request: Request, book: BookDetails) {
  const asked = new URL(request.url).searchParams.get("date") ?? "";
  const date = Number.isNaN(Date.parse(asked)) ? today() : asked;
  const view = periodAt(book.period, date);

  return { view, query: new URLSearchParams(view.range) };
}
