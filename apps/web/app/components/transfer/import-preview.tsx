import { type BookDetails, formatMoney, type ImportedExpense } from "@expense/shared";

type Props = { expenses: ImportedExpense[]; book: BookDetails };

/** The names that are not in the list yet, each once. */
function newNames(names: string[], known: string[]) {
  const taken = new Set(known.map((name) => name.toLowerCase()));
  return [...new Map(names.map((name) => [name.toLowerCase(), name]))]
    .filter(([key]) => !taken.has(key))
    .map(([, name]) => name);
}

/** What importing would add to the book. */
export function ImportPreview({ expenses, book }: Props) {
  const dates = expenses.map(({ date }) => date).toSorted();
  const total = expenses.reduce((sum, { amount }) => sum + amount, 0);
  const people = book.people.map(({ name }) => name);

  const facts = [
    ["Total", formatMoney(total, book.currency)],
    ["Dates", `${dates[0]} to ${dates.at(-1)}`],
    ["New people", newNames(expenses.map(({ paidBy }) => paidBy), people).join(", ")],
    ["New categories", newNames(expenses.map(({ category }) => category), book.categories).join(", ")],
    ["New tags", newNames(expenses.flatMap(({ tags }) => tags), book.tags).join(", ")],
  ].filter(([, value]) => value);

  return (
    <div className="space-y-3 rounded-lg bg-subtle p-4 text-sm">
      <dl className="space-y-1.5">
        {facts.map(([label, value]) => (
          <div key={label} className="flex gap-3">
            <dt className="w-28 shrink-0 text-muted">{label}</dt>
            <dd className="min-w-0 font-medium break-words">{value}</dd>
          </div>
        ))}
      </dl>
      <p className="text-xs text-muted">Expenses already in this book are skipped.</p>
    </div>
  );
}
