import { Card, Chip } from "@foundry/ui";
import { colorsOf } from "../../lib/series";
import { expenses, format, people, total } from "./sample";

const colors = colorsOf(people);

export function SampleExpenses() {
  return (
    <Card flush>
      <div className="flex items-end justify-between gap-4 border-b border-line px-5 py-4">
        <div>
          <p className="font-semibold">Home</p>
          <p className="text-sm text-muted">December 2026</p>
        </div>
        <p className="text-2xl font-semibold tracking-tight tabular-nums">{format(total)}</p>
      </div>
      <ul className="divide-y divide-line">
        {expenses.map(({ name, category, paidBy, date, amount }) => (
          <li key={name} className="flex items-center justify-between gap-4 px-5 py-3 text-sm">
            <div className="min-w-0 space-y-1.5">
              <p className="truncate font-medium">{name}</p>
              <p className="flex flex-wrap items-center gap-1.5 text-xs text-muted">
                {date}
                <Chip tone="brand">{category}</Chip>
                <Chip dot={colors.get(paidBy)}>{people.find(({ id }) => id === paidBy)?.name}</Chip>
              </p>
            </div>
            <p className="font-medium tabular-nums">{format(amount)}</p>
          </li>
        ))}
      </ul>
    </Card>
  );
}
