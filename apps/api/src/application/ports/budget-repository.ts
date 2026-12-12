import type { Budget, BudgetKind } from "@expense/shared";

export type BudgetRecord = { targetId: string; kind: BudgetKind; bookId: string; amount: number };

export interface BudgetRepository {
  /** The whole book first, then the rest by kind and name. */
  list(bookId: string): Promise<Budget[]>;
  /** Adds the budget, or changes the amount if its target already has one. */
  save(budget: BudgetRecord): Promise<void>;
  remove(bookId: string, targetId: string): Promise<void>;
}
