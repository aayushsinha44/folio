import { type Book, bookSettingsSchema, check } from "@folio/shared";
import { ModalPage } from "../../components/modal-page";
import { SettingsFileForm } from "../../components/transfer/settings-file-form";
import { change, send } from "../../lib/api.server";
import { redirectWithFlash } from "../../lib/flash.server";
import { titleOf } from "../../lib/app-name";
import type { Route } from "./+types/restore-book";

export const meta: Route.MetaFunction = () => titleOf("Restore a book");

export async function action({ request }: Route.ActionArgs) {
  const { data: settings, error } = check(bookSettingsSchema, await request.json());
  if (!settings) return { error };

  const { name, currency, period } = settings;
  const body = { name, currency, period, budget: null };
  const created = await change<Book>(request, "/api/books", { body });
  if (!created.data) return { error: created.error };

  const book = created.data.id;
  const failure = await send(request, `/api/books/${book}/import/settings`, { body: settings });
  return failure ?? redirectWithFlash(`/books/${book}/settings`, "🎉", `${name} is back`);
}

export default function RestoreBook({ actionData }: Route.ComponentProps) {
  return (
    <ModalPage
      title="Restore a book"
      description="Create a book from a settings file. After that, import its expenses from the new book's Settings tab."
      error={actionData?.error}
    >
      <SettingsFileForm submitLabel="Create book" />
    </ModalPage>
  );
}
