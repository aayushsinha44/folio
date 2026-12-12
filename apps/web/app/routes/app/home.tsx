import type { Book } from "@expense/shared";
import { buttonClass } from "@expense/ui";
import { Link, redirect } from "react-router";
import { BookList } from "../../components/books/book-list";
import { load } from "../../lib/api.server";
import { forgetPage, getRememberedPage } from "../../lib/return-to.server";
import type { Route } from "./+types/home";

export const meta: Route.MetaFunction = () => [{ title: "Your books | Expenses" }];

/** Every sign-in ends here, so this is where people are sent on to the page they wanted. */
export async function loader({ request }: Route.LoaderArgs) {
  const page = await getRememberedPage(request);
  if (page) throw redirect(page, { headers: await forgetPage() });

  return load<Book[]>(request, "/api/books");
}

export default function Home({ loaderData: books }: Route.ComponentProps) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold">Your books</h1>
        <Link to="/books/new" className={buttonClass()}>
          New book
        </Link>
      </div>
      <BookList books={books} />
    </div>
  );
}
