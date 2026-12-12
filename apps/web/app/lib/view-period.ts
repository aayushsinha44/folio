import { type BookDetails, periodAt } from "@expense/shared";
import type { RouterContextProvider } from "react-router";
import { timezoneContext, todayIn } from "./timezone";

/** The part of the book being looked at: the period around `?date=`, or the current one. */
export function viewPeriod(request: Request, context: Readonly<RouterContextProvider>, book: BookDetails) {
  const asked = new URL(request.url).searchParams.get("date") ?? "";
  const date = Number.isNaN(Date.parse(asked)) ? todayIn(context.get(timezoneContext)) : asked;
  const view = periodAt(book.period, date);

  return { view, query: new URLSearchParams(view.range).toString() };
}
