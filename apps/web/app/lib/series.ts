import type { ByPerson, Person } from "@expense/shared";
import type { Part } from "@expense/ui";

const COLORS = 8;

/** Splits totals into one part per person. A person keeps the same colour in every chart. */
export const partsFor = (people: Person[], totals: ByPerson): Part[] =>
  people.map(({ id, name }, index) => ({
    id,
    name,
    value: totals[id] ?? 0,
    color: `var(--color-series-${index < COLORS ? index + 1 : "other"})`,
  }));
