import { type BookDetails, type Expense, formatMoney } from "@expense/shared";
import { Card } from "@expense/ui";
import { Link } from "react-router";

const showDate = (date: string) =>
  new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" }).format(
    new Date(date),
  );

export function ExpenseList({ expenses, book }: { expenses: Expense[]; book: BookDetails }) {
  if (expenses.length === 0) {
    return (
      <Card>
        <p className="text-stone-600">No expenses here yet.</p>
      </Card>
    );
  }

  const names = new Map(book.people.map(({ id, name }) => [id, name]));

  return (
    <Card>
      <ul className="-my-4 divide-y divide-stone-200">
        {expenses.map(({ id, name, amount, category, tags, paidBy, date }) => (
          <li key={id}>
            <Link
              to={`/books/${book.id}/expenses/${id}`}
              className="-mx-4 flex justify-between gap-4 px-4 py-3 hover:bg-stone-50"
            >
              <span className="min-w-0">
                <span className="block truncate font-medium">{name}</span>
                <span className="block text-sm text-stone-600">
                  {showDate(date)}, {category}, {names.get(paidBy)}
                </span>
                {tags.length > 0 && (
                  <span className="block truncate text-sm text-stone-600">
                    {tags.map((tag) => `#${tag}`).join(" ")}
                  </span>
                )}
              </span>
              <span className="font-medium tabular-nums">{formatMoney(amount, book.currency)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </Card>
  );
}
