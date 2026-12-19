import { BackLink, ContentSkeleton, useOpening } from "@foundry/ui";
import { Outlet, useNavigation } from "react-router";
import { BookTabs } from "../../../components/books/book-tabs";
import { fetchBook } from "../../../lib/book";
import { keepUnderModal, tabOf } from "../../../lib/pages";
import { titleOf } from "../../../lib/app-name";
import type { Route } from "./+types/layout";

export const meta: Route.MetaFunction = ({ loaderData }) =>
  titleOf(loaderData?.name ?? "Book");

export const clientLoader = ({ params }: Route.ClientLoaderArgs) => fetchBook(params.bookId);

export const shouldRevalidate = keepUnderModal;

export default function BookLayout({ loaderData: book }: Route.ComponentProps) {
  const loading = useNavigation().state === "loading";

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <BackLink to="/home" label="Back to books" />
        <h1 className="truncate text-2xl font-semibold tracking-tight">{book.name}</h1>
      </div>
      <BookTabs />
      <div aria-busy={loading} className="transition-opacity delay-100 aria-busy:opacity-50">
        {useOpening(tabOf) ? <ContentSkeleton /> : <Outlet />}
      </div>
    </div>
  );
}
