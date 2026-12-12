import { type Book, check, currencyFor, newBookSchema } from "@expense/shared";
import { redirect } from "react-router";
import { BookForm } from "../../components/books/book-form";
import { FormPage } from "../../components/form-page";
import { callApi } from "../../lib/api.server";
import { timezoneContext } from "../../lib/timezone";
import type { Route } from "./+types/new-book";

export const meta: Route.MetaFunction = () => [{ title: "New book | Expenses" }];

export const loader = ({ context }: Route.LoaderArgs) => currencyFor(context.get(timezoneContext));

export async function action({ request }: Route.ActionArgs) {
  const { data: body, error } = check(newBookSchema, Object.fromEntries(await request.formData()));
  if (!body) return { error };

  const response = await callApi(request, "/api/books", { body });
  if (!response.ok) return { error: "The book could not be created. Please try again." };
  return redirect(`/books/${(await response.json<Book>()).id}`);
}

export default function NewBook({ loaderData: currency, actionData }: Route.ComponentProps) {
  return (
    <FormPage title="New book" error={actionData?.error}>
      <BookForm currency={currency} />
    </FormPage>
  );
}
