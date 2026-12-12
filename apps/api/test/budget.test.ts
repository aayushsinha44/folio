import { type Budget, type Expense, measureBudgets, trackBudgets } from "@folio/shared";
import { expect, test } from "vitest";

const budgets: Budget[] = [
  { targetId: "book", kind: "overall", name: null, amount: 1000, alertAt: [] },
  { targetId: "grocery", kind: "category", name: "Grocery", amount: 200, alertAt: [] },
  { targetId: "ravi", kind: "person", name: "Ravi", amount: 500, alertAt: [] },
  { targetId: "online", kind: "tag", name: "online", amount: 400, alertAt: [] },
];

const expense = (id: string, amount: number, category: string, tags: string[] = [], paidBy = "asha"): Expense => ({
  id,
  amount,
  category,
  tags,
  name: id,
  paidBy,
  date: "2026-12-01",
});

// Newest first, the way the API returns them.
const expenses = [
  expense("third", 150, "Grocery", ["online"]),
  expense("second", 500, "Rent", [], "ravi"),
  expense("first", 100, "Grocery", ["online"]),
];

const totals = { book: 750, grocery: 250, ravi: 500, online: 250 };

test("each budget is measured against what was spent on it", () => {
  const used = measureBudgets(budgets, totals).map(({ spent, ratio }) => [spent, ratio]);

  expect(used).toEqual([
    [750, 0.75],
    [250, 1.25],
    [500, 1],
    [250, 0.625],
  ]);
});

test("an expense shows the budget it brought closest to the limit at that moment", () => {
  const tracked = trackBudgets(budgets, expenses, totals);

  expect(tracked.get("first")).toMatchObject({ targetId: "grocery", ratio: 0.5 });
  expect(tracked.get("second")).toMatchObject({ targetId: "ravi", ratio: 1 });
  expect(tracked.get("third")).toMatchObject({ targetId: "grocery", ratio: 1.25 });
  expect(trackBudgets([], expenses, totals).size).toBe(0);
});
