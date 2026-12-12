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
