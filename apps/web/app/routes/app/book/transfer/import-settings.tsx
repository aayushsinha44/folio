import { ModalPage } from "../../../../components/modal-page";
import { SettingsFileForm } from "../../../../components/transfer/settings-file-form";
import { send } from "../../../../lib/api";
import { redirectWithFlash } from "../../../../lib/flash";
import type { Route } from "./+types/import-settings";

export async function clientAction({ request, params }: Route.ClientActionArgs) {
  const path = `/api/books/${params.bookId}/import/settings`;
  const failure = await send(path, { body: await request.json() });
  return failure ?? redirectWithFlash(`/books/${params.bookId}/settings`, "✨", "Settings imported");
}

export default function ImportSettings({ actionData }: Route.ComponentProps) {
  return (
    <ModalPage
      title="Import settings"
      description="This changes the book's name, period and budgets to those in the file. People, categories and tags are added, and nothing is removed."
      error={actionData?.error}
    >
      <SettingsFileForm submitLabel="Import settings" />
    </ModalPage>
  );
}
