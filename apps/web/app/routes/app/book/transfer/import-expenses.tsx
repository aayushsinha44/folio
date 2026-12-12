import type { ImportResult } from "@expense/shared";
import { ModalPage } from "../../../../components/modal-page";
import { ExpenseImportForm } from "../../../../components/transfer/expense-import-form";
import { change } from "../../../../lib/api.server";
import { useBook } from "../../../../lib/book";
import { countExpenses } from "../../../../lib/count-expenses";
import { redirectWithFlash } from "../../../../lib/flash.server";
import type { Route } from "./+types/import-expenses";

export async function action({ request, params }: Route.ActionArgs) {
  const path = `/api/books/${params.bookId}/import/expenses`;
  const { data, error } = await change<ImportResult>(request, path, { body: await request.json() });
  if (!data) return { error };

  const list = `/books/${params.bookId}/expenses`;
  if (data.added === 0) return redirectWithFlash(list, "👍", "Nothing new, they are all here already");

  const skipped = data.skipped > 0 ? `, ${data.skipped} already there` : "";
  return redirectWithFlash(list, "🎉", `${countExpenses(data.added)} added${skipped}`);
}

export default function ImportExpenses({ actionData }: Route.ComponentProps) {
  return (
    <ModalPage
      title="Import expenses"
      description="Add expenses from a spreadsheet. You see what is in the file before anything is added."
      error={actionData?.error}
    >
      <ExpenseImportForm book={useBook()} />
    </ModalPage>
  );
}
