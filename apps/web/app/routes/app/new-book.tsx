import { type Book, check, newBookSchema } from "@expense/shared";
import { redirect } from "react-router";
import { BookForm } from "../../components/books/book-form";
import { ModalPage } from "../../components/modal-page";
import { callApi } from "../../lib/api.server";
import { userContext } from "../../lib/user-context";
import type { Route } from "./+types/new-book";

export const meta: Route.MetaFunction = () => [{ title: "New book | Expenses" }];

export const loader = ({ context }: Route.LoaderArgs) => context.get(userContext).currency;

export async function action({ request }: Route.ActionArgs) {
  const { data: body, error } = check(newBookSchema, Object.fromEntries(await request.formData()));
  if (!body) return { error };

  const response = await callApi(request, "/api/books", { body });
  if (!response.ok) return { error: "The book could not be created. Please try again." };
  return redirect(`/books/${(await response.json<Book>()).id}/expenses`);
}

export default function NewBook({ loaderData: currency, actionData }: Route.ComponentProps) {
  return (
    <ModalPage
      title="New book"
      description="A book keeps the expenses for one thing together. You can invite others to it."
      error={actionData?.error}
    >
      <BookForm defaults={{ currency, period: "monthly" }} submitLabel="Create book" />
    </ModalPage>
  );
}
