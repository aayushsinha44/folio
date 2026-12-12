import { bookChangesSchema, check } from "@folio/shared";
import { Card, ConfirmButton } from "@folio/ui";
import { Trash2 } from "lucide-react";
import { Form, Outlet } from "react-router";
import { BookForm } from "../../../components/books/book-form";
import { EmailChoices } from "../../../components/books/email-choices";
import { FormPage } from "../../../components/form-page";
import { TransferCard } from "../../../components/transfer/transfer-card";
import { send } from "../../../lib/api.server";
import { useBook } from "../../../lib/book";
import { redirectWithFlash } from "../../../lib/flash.server";
import type { Route } from "./+types/settings";

/** PATCH saves the person's own choices, the others are about the whole book. */
export async function action({ request, params }: Route.ActionArgs) {
  const path = `/api/books/${params.bookId}`;

  if (request.method === "DELETE") {
    return (await send(request, path, { method: "DELETE" })) ?? redirectWithFlash("/home", "👍", "Book deleted");
  }

  if (request.method === "PATCH") {
    const body = { budgetAlerts: (await request.formData()).has("budgetAlerts") };
    return (
      (await send(request, `${path}/people/me/emails`, { method: "PUT", body })) ??
      redirectWithFlash(`/books/${params.bookId}/settings`, "📬", "Your emails are saved")
    );
  }

  const { data: body, error } = check(bookChangesSchema, Object.fromEntries(await request.formData()));
  if (!body) return { error };
  return (await send(request, path, { method: "PUT", body })) ?? redirectWithFlash(`/books/${params.bookId}/expenses`, "✨", "Book settings saved");
}

export default function Settings({ actionData }: Route.ComponentProps) {
  const book = useBook();

  return (
    <div className="space-y-6">
      <FormPage
        title="Book settings"
        description="Changes apply for everyone in this book."
        error={actionData?.error}
      >
        <BookForm defaults={book} submitLabel="Save changes" />
      </FormPage>
      <EmailChoices />
      <TransferCard />
      {book.role === "admin" && <DeleteBook name={book.name} />}
      <Outlet />
    </div>
  );
}

function DeleteBook({ name }: { name: string }) {
  return (
    <div className="mx-auto max-w-lg">
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-medium">Delete this book</h2>
            <p className="text-sm text-muted">Removes it for everyone, with all its expenses.</p>
          </div>
          <ConfirmButton
            label="Delete book"
            icon={<Trash2 className="size-4" />}
            variant="danger"
            title={`Delete “${name}”?`}
            text="All of its expenses, categories, tags and invites will be deleted for everyone in it. This cannot be undone."
          >
            {(buttons) => <Form method="delete">{buttons}</Form>}
          </ConfirmButton>
        </div>
      </Card>
    </div>
  );
}
