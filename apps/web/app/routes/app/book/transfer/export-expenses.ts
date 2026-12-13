import { type Expense, toRows } from "@folio/shared";
import { load } from "../../../../lib/api";
import { getBook } from "../../../../lib/book";
import { today } from "../../../../lib/today";
import { toCsv } from "../../../../lib/transfer/csv";
import { download } from "../../../../lib/transfer/download";
import type { Route } from "./+types/export-expenses";

/** Saves the file instead of showing a page. */
export async function clientLoader({ params }: Route.ClientLoaderArgs) {
  const book = await getBook(params.bookId);
  const expenses = await load<Expense[]>(`/api/books/${book.id}/expenses/all`);
  download(await toCsv(toRows(expenses, book)), "text/csv", book.name, `expenses-${today()}.csv`);
  return null;
}
