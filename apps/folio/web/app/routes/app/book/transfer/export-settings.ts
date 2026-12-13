import { toSettings } from "@folio/shared";
import { getBook } from "../../../../lib/book";
import { today } from "../../../../lib/today";
import { download } from "../../../../lib/transfer/download";
import type { Route } from "./+types/export-settings";

/** Saves the file instead of showing a page. */
export async function clientLoader({ params }: Route.ClientLoaderArgs) {
  const book = await getBook(params.bookId);
  const content = JSON.stringify(toSettings(book), null, 2);
  download(content, "application/json", book.name, `settings-${today()}.json`);
  return null;
}
