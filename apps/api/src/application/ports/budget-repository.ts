import type { Budget, BudgetKind } from "@expense/shared";

export type BudgetRecord = { targetId: string; kind: BudgetKind; bookId: string; amount: number };

export interface BudgetRepository {
  /** The whole book first, then the rest by kind and name. */
  list(bookId: string): Promise<Budget[]>;
  /** Adds the budgets, or changes the amount of those whose target already has one. */
  save(budgets: BudgetRecord[]): Promise<void>;
  remove(bookId: string, targetId: string): Promise<void>;
}
