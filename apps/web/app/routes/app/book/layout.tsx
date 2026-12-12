import type { BookDetails } from "@folio/shared";
import { Outlet, useNavigation } from "react-router";
import { BookTabs } from "../../../components/books/book-tabs";
import { ContentSkeleton } from "../../../components/page-skeleton";
import { load } from "../../../lib/api.server";
import { bookContext } from "../../../lib/book";
import { keepUnderModal } from "../../../lib/pages";
import { useOpening } from "../../../lib/use-opening";
import { titleOf } from "../../../lib/app-name";
import type { Route } from "./+types/layout";

export const meta: Route.MetaFunction = ({ loaderData }) =>
  titleOf(loaderData?.name ?? "Book");

export const middleware: Route.MiddlewareFunction[] = [
  async ({ request, params, context }) => {
    context.set(bookContext, await load<BookDetails>(request, `/api/books/${params.bookId}`));
  },
];

export const loader = ({ context }: Route.LoaderArgs) => context.get(bookContext);

export const shouldRevalidate = keepUnderModal;

export default function BookLayout({ loaderData: book }: Route.ComponentProps) {
  const loading = useNavigation().state === "loading";

  return (
    <div className="space-y-6">
      <h1 className="truncate text-2xl font-semibold tracking-tight">{book.name}</h1>
      <BookTabs />
      <div aria-busy={loading} className="transition-opacity delay-100 aria-busy:opacity-50">
        {useOpening("tab") ? <ContentSkeleton /> : <Outlet />}
      </div>
    </div>
  );
}
