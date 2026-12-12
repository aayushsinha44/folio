import { newBookSchema } from "@expense/shared";
import { data, redirect } from "react-router";
import { BookForm } from "../components/book-form";
import { BookList } from "../components/book-list";
import { Card } from "../components/card";
import { api } from "../lib/api.server";
import type { Route } from "./+types/home";

export const meta: Route.MetaFunction = () => [{ title: "Expenses" }];

export async function loader() {
  const [{ message }, books] = await Promise.all([api.hello(), api.listBooks()]);
  return { message, books };
}

export async function action({ request }: Route.ActionArgs) {
  const book = newBookSchema.safeParse(Object.fromEntries(await request.formData()));
  if (!book.success) throw data("Invalid book", { status: 400 });

  await api.createBook(book.data);
  return redirect("/");
}

export default function Home({ loaderData }: Route.ComponentProps) {
  return (
    <main className="mx-auto max-w-md space-y-6 p-6">
      <header>
        <h1 className="text-2xl font-semibold">Expenses</h1>
        <p className="text-stone-600">{loaderData.message}</p>
      </header>
      <Card>
        <BookList books={loaderData.books} />
      </Card>
      <Card>
        <BookForm key={loaderData.books.length} />
      </Card>
    </main>
  );
}
