import { type Currency, formatMoney } from "./currency";
import type { Expense } from "./expense";

/** What a budget limits. */
export const budgetKinds = ["overall", "category", "person", "tag"] as const;
export type BudgetKind = (typeof budgetKinds)[number];

/** A limit for each period of the book. `name` is what it limits, or null for the whole book. */
export type Budget = {
  targetId: string;
  kind: BudgetKind;
  name: string | null;
  amount: number;
  /** The percentages at which people are emailed. */
  alertAt: number[];
};

export const DEFAULT_ALERTS = [80, 100];

/** `ratio` is the share that is used up: 1 is all of it, more is over. */
export type BudgetUse = Budget & { spent: number; ratio: number };

function covers({ kind, name, targetId }: Budget, { category, tags, paidBy }: Expense) {
  switch (kind) {
    case "overall":
      return true;
    case "category":
      return category === name;
    case "person":
      return paidBy === targetId;
    case "tag":
      return tags.includes(name ?? "");
  }
}

const useOf = (budget: Budget, spent: number): BudgetUse => ({
  ...budget,
  spent,
  ratio: spent / budget.amount,
});

/** How much of each budget the expenses of one period use. */
export const measureBudgets = (budgets: Budget[], expenses: Expense[]) =>
  budgets.map((budget) => {
    const covered = expenses.filter((expense) => covers(budget, expense));
    return useOf(budget, covered.reduce((sum, { amount }) => sum + amount, 0));
  });

/**
 * For each expense, the budget it left closest to its limit, as it stood right after that expense.
 * Expects the expenses of one period, newest first.
 */
export function trackBudgets(budgets: Budget[], expenses: Expense[]) {
  const spent = new Map<string, number>();
  const tightest = new Map<string, BudgetUse>();

  for (const expense of expenses.toReversed()) {
    for (const budget of budgets.filter((one) => covers(one, expense))) {
      const total = (spent.get(budget.targetId) ?? 0) + expense.amount;
      spent.set(budget.targetId, total);

      const use = useOf(budget, total);
      if (use.ratio > (tightest.get(expense.id)?.ratio ?? 0)) tightest.set(expense.id, use);
    }
  }

  return tightest;
}

export const budgetName = ({ kind, name }: Pick<Budget, "kind" | "name">) => {
  if (kind === "overall") return "Whole book";
  return kind === "tag" ? `#${name}` : (name ?? "");
};

export const isOver = ({ ratio }: BudgetUse) => ratio > 1;

export const toPercent = (ratio: number) => `${Math.round(ratio * 100)}%`;

/** How far from the limit: "₹800 over" and "13% over", or what is left. */
export function marginOf(use: BudgetUse, currency: Currency) {
  const side = isOver(use) ? "over" : "left";
  return {
    amount: `${formatMoney(Math.abs(use.amount - use.spent), currency)} ${side}`,
    percent: `${toPercent(Math.abs(1 - use.ratio))} ${side}`,
  };
}
