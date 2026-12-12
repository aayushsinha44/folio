import { type Book, check, newBookSchema, toMinorUnits } from "@expense/shared";
import { redirect } from "react-router";
import { BookForm } from "../../components/books/book-form";
import { ModalPage } from "../../components/modal-page";
import { callApi } from "../../lib/api.server";
import { useUser } from "../../lib/user-context";
import type { Route } from "./+types/new-book";

export const meta: Route.MetaFunction = () => [{ title: "New book | Expenses" }];

export async function action({ request }: Route.ActionArgs) {
  const { budget, ...values } = Object.fromEntries(await request.formData());
  const { data: body, error } = check(newBookSchema, {
    ...values,
    budget: budget ? toMinorUnits(String(budget)) : null,
  });
  if (!body) return { error };

  const response = await callApi(request, "/api/books", { body });
  if (!response.ok) return { error: "The book could not be created. Please try again." };
  return redirect(`/books/${(await response.json<Book>()).id}/expenses`);
}

export default function NewBook({ actionData }: Route.ComponentProps) {
  return (
    <ModalPage
      title="New book"
      description="A book keeps the expenses for one thing together. You can invite others to it."
      error={actionData?.error}
    >
      <BookForm defaults={{ currency: useUser().currency, period: "monthly" }} submitLabel="Create book" />
    </ModalPage>
  );
}
