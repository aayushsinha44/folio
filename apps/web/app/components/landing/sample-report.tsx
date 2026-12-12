import { type ByPerson, formatMoney } from "@expense/shared";
import { BarList, Card, Chip } from "@expense/ui";
import { colorsOf, partsFor } from "../../lib/series";

const people = [
  { id: "asha", name: "Asha" },
  { id: "ravi", name: "Ravi" },
];

const groups: { name: string; byPerson: ByPerson }[] = [
  { name: "Rent", byPerson: { asha: 2500000 } },
  { name: "Grocery", byPerson: { asha: 620000, ravi: 480000 } },
  { name: "Eating out", byPerson: { asha: 210000, ravi: 390000 } },
  { name: "Travel", byPerson: { ravi: 340000 } },
];

const bars = groups.map(({ name, byPerson }) => {
  const parts = partsFor(people, byPerson);
  return { name, parts, total: parts.reduce((sum, { value }) => sum + value, 0) };
});

const colors = colorsOf(people);
const format = (amount: number) => formatMoney(amount, "INR");

/** The app's real report, filled with made-up numbers. */
export function SampleReport() {
  return (
    <Card>
      <div className="space-y-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm text-muted">Spent this month</p>
            <p className="text-3xl font-semibold tracking-tight">
              {format(bars.reduce((sum, { total }) => sum + total, 0))}
            </p>
          </div>
          <Chip>Example</Chip>
        </div>
        <BarList bars={bars} format={format} />
        <div className="flex gap-2">
          {people.map(({ id, name }) => (
            <Chip key={id} dot={colors.get(id)}>
              {name}
            </Chip>
          ))}
        </div>
      </div>
    </Card>
  );
}
