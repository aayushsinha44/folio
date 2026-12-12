/** `amount` is in the smallest unit of the book's currency. `paidBy` is the id of a person. */
export type Expense = {
  id: string;
  name: string;
  amount: number;
  category: string;
  tags: string[];
  paidBy: string;
  date: string;
};

/** What was spent, keyed by the id of the book, a category, a person or a tag. */
export type Totals = Record<string, number>;

export type Spending = { count: number; totals: Totals };

export type ExpensePage = {
  /** Newest first. */
  expenses: Expense[];
  /** The id to continue after, or null on the last page. */
  next: string | null;
  /** Of everything that matches, not only this page. */
  count: number;
  total: number;
  /** Of the whole period, whatever the filter, for its budgets. */
  periodTotals: Totals;
  /**
   * What was spent up to and including the first expense on this page. Null with a filter, because
   * the expenses in between are missing.
   */
  totalsFromHere: Totals | null;
};

/** Totals, keyed by person id. */
export type ByPerson = Record<string, number>;

export type ReportGroup = { name: string; total: number; byPerson: ByPerson };

/** An expense with several tags counts under each of them. */
export type Report = {
  total: number;
  byPerson: ByPerson;
  categories: ReportGroup[];
  tags: ReportGroup[];
};
