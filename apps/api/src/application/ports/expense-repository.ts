import type { DateRange, Expense, ExpenseInput } from "@expense/shared";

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
  find(bookId: string, id: string): Promise<Expense | undefined>;
  /** Adds the expense, or updates the one with the same id. */
  save(expense: ExpenseRecord): Promise<void>;
  /** Adds many new expenses at once, given newest first. */
  addMany(expenses: ExpenseRecord[]): Promise<void>;
  remove(bookId: string, id: string): Promise<void>;
  isPayer(personId: string): Promise<boolean>;
}
