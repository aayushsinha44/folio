import type { Book } from "@expense/shared";
import { Card } from "@expense/ui";
import { Link } from "react-router";

export function BookList({ books }: { books: Book[] }) {
  if (books.length === 0) {
    return (
      <Card>
        <p className="text-stone-600">
          A book holds the expenses for one thing, such as your home or a trip. Create your first one
          to start tracking.
        </p>
      </Card>
    );
  }

  return (
    <ul className="grid gap-4 sm:grid-cols-2">
      {books.map(({ id, name, period, currency }) => (
        <li key={id}>
          <Link
            to={`/books/${id}`}
            className="block rounded-xl border border-stone-200 bg-white p-4 hover:border-brand"
          >
            <span className="block truncate font-medium">{name}</span>
            <span className="text-sm text-stone-600 capitalize">
              {period === "none" ? "All time" : period}, {currency}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
