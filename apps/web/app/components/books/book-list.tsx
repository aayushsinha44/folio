import type { Book } from "@expense/shared";
import { Chip } from "@expense/ui";
import { BookOpen, ChevronRight } from "lucide-react";
import { Link } from "react-router";
import { periodNames } from "../../lib/options";

export function BookList({ books }: { books: Book[] }) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {books.map(({ id, name, period, currency }) => (
        <li key={id}>
          <Link
            to={`/books/${id}/expenses`}
            className="flex items-center gap-4 rounded-xl border border-line bg-surface p-5 shadow-xs transition hover:border-brand hover:shadow-md"
          >
            <span className="rounded-lg bg-brand-soft p-2.5 text-brand-ink">
              <BookOpen className="size-5" />
            </span>
            <span className="min-w-0 flex-1 space-y-1.5">
              <span className="block truncate font-medium">{name}</span>
              <span className="flex gap-1.5">
                <Chip>{periodNames[period]}</Chip>
                <Chip>{currency}</Chip>
              </span>
            </span>
            <ChevronRight className="size-5 text-muted" />
          </Link>
        </li>
      ))}
    </ul>
  );
}
