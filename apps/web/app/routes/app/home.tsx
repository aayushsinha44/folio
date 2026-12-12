import type { Book } from "@folio/shared";
import { buttonClass, Emoji, EmptyState } from "@folio/ui";
import { BookOpen, Plus } from "lucide-react";
import { Link, Outlet, redirect } from "react-router";
import { BookList } from "../../components/books/book-list";
import { load } from "../../lib/api.server";
import { keepUnderModal } from "../../lib/pages";
import { forgetPage, getRememberedPage } from "../../lib/return-to.server";
import { userContext } from "../../lib/user-context";
import { titleOf } from "../../lib/app-name";
import type { Route } from "./+types/home";

export const meta: Route.MetaFunction = () => titleOf("Your books");

/** Every sign-in ends here, so this is where people are sent on to the page they wanted. */
export async function loader({ request, context }: Route.LoaderArgs) {
  const page = await getRememberedPage(request);
  if (page) throw redirect(page, { headers: await forgetPage() });

  const books = await load<Book[]>(request, "/api/books");
  const [firstName] = context.get(userContext).name.split(" ");
  return { books, firstName };
}

export const shouldRevalidate = keepUnderModal;

export default function Home({ loaderData: { books, firstName } }: Route.ComponentProps) {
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
