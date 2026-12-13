import type { Book } from "@folio/shared";
import { buttonClass, Emoji, EmptyState } from "@foundry/ui";
import { BookOpen, Plus } from "lucide-react";
import { Link, Outlet, redirect } from "react-router";
import { BookList } from "../../components/books/book-list";
import { load } from "../../lib/api";
import { keepUnderModal } from "../../lib/pages";
import { takeRememberedPage } from "../../lib/return-to";
import { useUser } from "../../lib/user-context";
import { titleOf } from "../../lib/app-name";
import type { Route } from "./+types/home";

export const meta: Route.MetaFunction = () => titleOf("Your books");

/** Every sign-in ends here, so this is where people are sent on to the page they wanted. */
export async function clientLoader() {
  // Loaded first: without a session this goes to sign-in, and the page stays remembered.
  const books = await load<Book[]>("/api/books");
  const page = takeRememberedPage();
  if (page) throw redirect(page);
  return books;
}

export const shouldRevalidate = keepUnderModal;

export default function Home({ loaderData: books }: Route.ComponentProps) {
  const [firstName] = useUser().name.split(" ");
  const newBook = (
    <Link to="/home/new" prefetch="render" className={buttonClass()}>
      <Plus className="size-4" />
      New book
    </Link>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Hi {firstName} <Emoji wave>👋</Emoji>
          </h1>
          <p className="text-muted">Here are your books.</p>
        </div>
        {books.length > 0 && newBook}
      </div>
      {books.length > 0 ? (
        <BookList books={books} />
      ) : (
        <EmptyState
          icon={<BookOpen />}
          title="Create your first book"
          text="A book holds the expenses for one thing, such as your home or a trip."
          action={newBook}
        />
      )}
      <Outlet />
    </div>
  );
}
