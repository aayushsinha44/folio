import type { ByPerson, Person } from "@expense/shared";
import type { Part } from "@expense/ui";

const COLORS = 8;

type Named = Pick<Person, "id" | "name">;

/** The colour of each person, by id. It is the same in every list and chart. */
export const colorsOf = (people: Named[]) =>
  new Map(
    people.map(({ id }, index) => [
      id,
      `var(--color-series-${index < COLORS ? index + 1 : "other"})`,
    ]),
  );

/** Splits totals into one part per person. */
export function partsFor(people: Named[], totals: ByPerson): Part[] {
  const colors = colorsOf(people);
  return people.map(({ id, name }) => ({
    id,
    name,
    value: totals[id] ?? 0,
    color: colors.get(id)!,
  }));
}
