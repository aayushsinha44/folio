import { formatMoney, periodAt, toMinorUnits } from "@expense/shared";
import { expect, test } from "vitest";

test.each([
  ["weekly", "2026-12-13", "7 Dec – 13 Dec 2026", "2026-12-07", "2026-12-13"],
  ["weekly", "2026-12-14", "14 Dec – 20 Dec 2026", "2026-12-14", "2026-12-20"],
  ["monthly", "2028-02-10", "February 2028", "2028-02-01", "2028-02-29"],
  ["quarterly", "2026-12-12", "Oct – Dec 2026", "2026-10-01", "2026-12-31"],
  ["yearly", "2026-12-12", "2026", "2026-01-01", "2026-12-31"],
] as const)("%s at %s is %s", (period, date, label, from, to) => {
  expect(periodAt(period, date)).toMatchObject({ label, range: { from, to } });
});

test("moving to the next period crosses the year", () => {
  expect(periodAt("monthly", "2026-12-12")).toMatchObject({ previous: "2026-11-30", next: "2027-01-01" });
});

test("amounts are stored as whole numbers", () => {
  expect(toMinorUnits("125.50")).toBe(12550);
  expect(toMinorUnits("1.005")).toBeNaN();
  expect(toMinorUnits("-5")).toBeNaN();
  expect(formatMoney(12345600, "INR")).toBe("₹1,23,456");
  expect(formatMoney(12550, "USD")).toBe("$125.50");
});
