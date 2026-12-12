import { type Budget, type BudgetUse, type Currency, formatMoney, type Period } from "@expense/shared";

const GREEN = 150;
const RED = 27;

/** Moves slowly from green through yellow to red, and stays red once the budget is used up. */
export function budgetColor(ratio: number) {
  const used = Math.min(ratio, 1) ** 2;
  return `oklch(${0.72 - 0.12 * used} ${0.16 + 0.06 * used} ${GREEN + (RED - GREEN) * used})`;
}

export const budgetName = ({ kind, name }: Pick<Budget, "kind" | "name">) => {
  if (kind === "overall") return "Whole book";
  return kind === "tag" ? `#${name}` : (name ?? "");
};

/** "75% of Grocery" */
export function describeUse(use: BudgetUse) {
  const used = toPercent(use.ratio);
  if (use.kind === "overall") return `${used} of budget`;
  if (use.kind === "person") return `${used} of ${use.name?.split(" ")[0]}'s budget`;
  return `${used} of ${budgetName(use)}`;
}

export const isOver = ({ ratio }: BudgetUse) => ratio > 1;

const toPercent = (ratio: number) => `${Math.round(ratio * 100)}%`;

/** How far from the limit: "₹800 over" and "13% over", or what is left. */
export function marginOf(use: BudgetUse, currency: Currency) {
  const side = isOver(use) ? "over" : "left";
  return {
    amount: `${formatMoney(Math.abs(use.amount - use.spent), currency)} ${side}`,
    percent: `${toPercent(Math.abs(1 - use.ratio))} ${side}`,
  };
}

/** "each month", for saying what a budget applies to. */
export const perPeriod: Record<Period, string> = {
  weekly: "each week",
  monthly: "each month",
  quarterly: "each quarter",
  yearly: "each year",
  none: "in total",
};
