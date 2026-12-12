import { type Expense, toRows } from "@folio/shared";
import { load } from "../../../../lib/api.server";
import { bookContext } from "../../../../lib/book";
import { timezoneContext, todayIn } from "../../../../lib/timezone";
import { toCsv } from "../../../../lib/transfer/csv";
import { download } from "../../../../lib/transfer/download.server";
import type { Route } from "./+types/export-expenses";

export async function loader({ request, context }: Route.LoaderArgs) {
  const book = context.get(bookContext);
  const expenses = await load<Expense[]>(request, `/api/books/${book.id}/expenses/all`);
  const today = todayIn(context.get(timezoneContext));
  return download(await toCsv(toRows(expenses, book)), "text/csv", book.name, `expenses-${today}.csv`);
}
