import type { DateRange, Expense, ExpenseFilter, ExpenseInput, Spending } from "@folio/shared";

export type ExpenseRecord = Omit<ExpenseInput, "category" | "tags"> & {
  id: string;
  bookId: string;
  createdBy: string;
  categoryId: string;
  tagIds: string[];
};

export interface ExpenseRepository {
  /** Newest first. */
  list(bookId: string, range: DateRange): Promise<Expense[]>;
  /** The ones that match, in parts. Continues after the expense with the id `after`. */
  page(bookId: string, filter: ExpenseFilter, size: number, after?: string): Promise<Expense[]>;
  /** Totals of the ones that match, or only of what comes after the expense with the id `after`. */
  spending(bookId: string, filter: ExpenseFilter, after?: string): Promise<Spending>;
  find(bookId: string, id: string): Promise<Expense | undefined>;
  /** Adds the expense, or updates the one with the same id. */
  save(expense: ExpenseRecord): Promise<void>;
  /** Adds many new expenses at once, given newest first. */
  addMany(expenses: ExpenseRecord[]): Promise<void>;
  remove(bookId: string, id: string): Promise<void>;
  isPayer(personId: string): Promise<boolean>;
}
