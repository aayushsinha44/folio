import type { ImportedExpense } from "./schemas";

const keyOf = ({ date, name, amount, category, paidBy }: ImportedExpense) =>
  JSON.stringify([date, amount, ...[name, category, paidBy].map((text) => text.toLowerCase())]);

/**
 * Leaves out expenses a book already has, so importing the same file twice adds nothing.
 * Two equal rows are two expenses: they are left out only if the book has both.
 */
export function newExpenses(imported: ImportedExpense[], existing: ImportedExpense[]) {
  const counts = new Map<string, number>();
  for (const key of existing.map(keyOf)) counts.set(key, (counts.get(key) ?? 0) + 1);

  return imported.filter((expense) => {
    const key = keyOf(expense);
    const left = counts.get(key) ?? 0;
    counts.set(key, left - 1);
    return left <= 0;
  });
}
