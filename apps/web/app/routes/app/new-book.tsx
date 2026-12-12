import { type Book, check, newBookSchema, toMinorUnits } from "@folio/shared";
import { Link } from "react-router";
import { BookForm } from "../../components/books/book-form";
import { ModalPage } from "../../components/modal-page";
import { change } from "../../lib/api.server";
import { redirectWithFlash } from "../../lib/flash.server";
import { useUser } from "../../lib/user-context";
import { titleOf } from "../../lib/app-name";
import type { Route } from "./+types/new-book";

export const meta: Route.MetaFunction = () => titleOf("New book");

export async function action({ request }: Route.ActionArgs) {
  const { budget, ...values } = Object.fromEntries(await request.formData());
  const { data: body, error } = check(newBookSchema, {
    ...values,
    budget: budget ? toMinorUnits(String(budget)) : null,
  });
  if (!body) return { error };

  const { data: book, error: failure } = await change<Book>(request, "/api/books", { body });
  if (!book) return { error: failure };
  return redirectWithFlash(`/books/${book.id}/expenses`, "🎉", `${book.name} is ready`);
}

export default function NewBook({ actionData }: Route.ComponentProps) {
  return (
    <ModalPage
      title="New book"
      description="A book keeps the expenses for one thing together. You can invite others to it."
      error={actionData?.error}
    >
      <BookForm defaults={{ currency: useUser().currency, period: "monthly" }} submitLabel="Create book" />
      <p className="text-center text-sm text-muted">
        Have a settings file?{" "}
        <Link to="/home/restore" className="font-medium text-brand-ink hover:underline">
          Restore a book
        </Link>
      </p>
    </ModalPage>
  );
}
