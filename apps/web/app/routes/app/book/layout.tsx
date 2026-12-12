import type { BookDetails } from "@expense/shared";
import { Outlet } from "react-router";
import { BookTabs } from "../../../components/books/book-tabs";
import { load } from "../../../lib/api.server";
import { bookContext } from "../../../lib/book";
import type { Route } from "./+types/layout";

export const meta: Route.MetaFunction = ({ loaderData }) => [
  { title: `${loaderData?.name ?? "Book"} | Expenses` },
];

export const middleware: Route.MiddlewareFunction[] = [
  async ({ request, params, context }) => {
    context.set(bookContext, await load<BookDetails>(request, `/api/books/${params.bookId}`));
  },
];

export const loader = ({ context }: Route.LoaderArgs) => context.get(bookContext);

export default function BookLayout({ loaderData: book }: Route.ComponentProps) {
  return (
    <div className="space-y-6">
      <h1 className="truncate text-2xl font-semibold tracking-tight">{book.name}</h1>
      <BookTabs />
      <Outlet />
    </div>
  );
}
