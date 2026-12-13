import type { BudgetUse, ByPerson, Currency } from "@folio/shared";
import { formatMoney } from "@folio/shared";

/** Made-up numbers for the landing page. They add up across all its examples. */
export const currency: Currency = "INR";
export const format = (amount: number) => formatMoney(amount, currency);

export const people = [
  { id: "asha", name: "Asha" },
  { id: "ravi", name: "Ravi" },
];

export const byPerson: ByPerson = { asha: 3330000, ravi: 1210000 };
export const total = 4540000;

export const categories: { name: string; total: number; byPerson: ByPerson }[] = [
  { name: "Rent", total: 2500000, byPerson: { asha: 2500000 } },
  { name: "Grocery", total: 1100000, byPerson: { asha: 620000, ravi: 480000 } },
  { name: "Eating out", total: 600000, byPerson: { asha: 210000, ravi: 390000 } },
  { name: "Travel", total: 340000, byPerson: { ravi: 340000 } },
];

export const expenses = [
  { name: "Dinner with friends", category: "Eating out", paidBy: "ravi", date: "12 Dec", amount: 240000 },
  { name: "Vegetables", category: "Grocery", paidBy: "asha", date: "11 Dec", amount: 86000 },
  { name: "Train tickets", category: "Travel", paidBy: "ravi", date: "9 Dec", amount: 340000 },
  { name: "December rent", category: "Rent", paidBy: "asha", date: "1 Dec", amount: 2500000 },
];

const budget = (kind: BudgetUse["kind"], name: string | null, spent: number, amount: number): BudgetUse => ({
  targetId: name ?? kind,
  kind,
  name,
  amount,
  alertAt: [80, 100],
  spent,
  ratio: spent / amount,
});

export const budgets = [
  budget("overall", null, total, 6000000),
  budget("category", "Grocery", 1100000, 1300000),
  budget("category", "Eating out", 600000, 500000),
  budget("person", "Ravi", 1210000, 2000000),
  budget("tag", "weekend", 240000, 500000),
];
