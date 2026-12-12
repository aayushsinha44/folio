import type { ExpensePage, ExpenseQuery } from "@folio/shared";
import type { ExpenseRepository } from "./ports/expense-repository";

const PAGE_SIZE = 100;

/** One page of the expenses that match, with the totals needed around them. */
export class ListExpenses {
  constructor(private expenses: ExpenseRepository) {}

  async execute(bookId: string, { after, ...filter }: ExpenseQuery): Promise<ExpensePage> {
    const { from, to, ...choices } = filter;
    const range = { from, to };
    const isFiltered = Object.values(choices).some(Boolean);

    const [expenses, period, matching, fromHere] = await Promise.all([
      // One more than fits, to know whether there is a next page.
      this.expenses.page(bookId, filter, PAGE_SIZE + 1, after),
      this.expenses.spending(bookId, range),
      isFiltered ? this.expenses.spending(bookId, filter) : undefined,
      after && !isFiltered ? this.expenses.spending(bookId, range, after) : undefined,
    ]);

    const shown = expenses.slice(0, PAGE_SIZE);
    const { count, totals } = matching ?? period;
    return {
      expenses: shown,
      next: expenses.length > PAGE_SIZE ? shown.at(-1)!.id : null,
      count,
      total: totals[bookId] ?? 0,
      periodTotals: period.totals,
      totalsFromHere: isFiltered ? null : (fromHere ?? period).totals,
    };
  }
}
