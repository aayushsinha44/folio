import { toSettings } from "@expense/shared";
import { bookContext } from "../../../../lib/book";
import { timezoneContext, todayIn } from "../../../../lib/timezone";
import { download } from "../../../../lib/transfer/download.server";
import type { Route } from "./+types/export-settings";

export function loader({ context }: Route.LoaderArgs) {
  const book = context.get(bookContext);
  const content = JSON.stringify(toSettings(book), null, 2);
  const today = todayIn(context.get(timezoneContext));
  return download(content, "application/json", book.name, `settings-${today}.json`);
}
