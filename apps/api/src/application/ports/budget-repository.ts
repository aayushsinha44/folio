import type { Budget, BudgetKind } from "@folio/shared";

export type BudgetRecord = {
  targetId: string;
  kind: BudgetKind;
  bookId: string;
  amount: number;
  alertAt: number[];
};

export interface BudgetRepository {
  /** The whole book first, then the rest by kind and name. */
  list(bookId: string): Promise<Budget[]>;
  /** The budgets of every book. */
  listAll(): Promise<(Budget & { bookId: string })[]>;
  /** Adds the budgets, or changes those whose target already has one. */
  save(budgets: BudgetRecord[]): Promise<void>;
  remove(bookId: string, targetId: string): Promise<void>;
}
