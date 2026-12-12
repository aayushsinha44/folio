import type { ByPerson, Expense, Report, ReportGroup } from "@expense/shared";

const add = (totals: ByPerson, { paidBy, amount }: Expense) => {
  totals[paidBy] = (totals[paidBy] ?? 0) + amount;
};

/** Adds up expenses under each name `namesOf` returns, largest total first. */
function groupBy(expenses: Expense[], namesOf: (expense: Expense) => string[]): ReportGroup[] {
  const groups = new Map<string, ReportGroup>();

  for (const expense of expenses) {
    for (const name of namesOf(expense)) {
      const group = groups.get(name) ?? { name, total: 0, byPerson: {} };
      group.total += expense.amount;
      add(group.byPerson, expense);
      groups.set(name, group);
    }
  }

  return [...groups.values()].sort((a, b) => b.total - a.total);
}

export function createReport(expenses: Expense[]): Report {
  const byPerson: ByPerson = {};
  for (const expense of expenses) add(byPerson, expense);

  return {
    total: expenses.reduce((sum, { amount }) => sum + amount, 0),
    byPerson,
    categories: groupBy(expenses, ({ category }) => [category]),
    tags: groupBy(expenses, ({ tags }) => tags),
  };
}
