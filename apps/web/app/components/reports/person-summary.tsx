import { Card, type Part, SplitBar } from "@expense/ui";

type Props = { total: string; parts: Part[]; format: (value: number) => string };

/** The total, and how much of it each person paid. Its list is the legend for the other charts. */
export function PersonSummary({ total, parts, format }: Props) {
  return (
    <Card>
      <div className="space-y-4">
        <div>
          <h2 className="text-sm text-muted">Total spent</h2>
          <p className="text-4xl font-semibold tracking-tight">{total}</p>
        </div>
        <SplitBar parts={parts} format={format} />
        <ul className="space-y-1 text-sm">
          {parts.map(({ id, name, value, color }) => (
            <li key={id} className="flex items-center gap-2">
              <span className="size-3 rounded-sm" style={{ backgroundColor: color }} />
              <span className="flex-1 truncate">{name}</span>
              <span className="font-medium tabular-nums">{format(value)}</span>
            </li>
          ))}
        </ul>
      </div>
    </Card>
  );
}
