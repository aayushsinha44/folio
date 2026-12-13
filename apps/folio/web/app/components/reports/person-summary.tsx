import { Card, Donut, type Part } from "@foundry/ui";

type Props = { total: number; parts: Part[]; format: (value: number) => string };

const percent = (value: number, total: number) => `${Math.round((value / total) * 100)}%`;

/** The total, and each person's share of it. Its list is the legend for the other charts. */
export function PersonSummary({ total, parts, format }: Props) {
  return (
    <Card>
      <div className="@container">
        <div className="flex flex-col items-center gap-8 @lg:flex-row">
          <Donut parts={parts} format={format}>
            <h2 className="text-xs text-muted">Total spent</h2>
            <p className="text-xl font-semibold tracking-tight">{format(total)}</p>
          </Donut>
          <ul className="w-full min-w-0 flex-1 divide-y divide-line text-sm">
            {parts.map(({ id, name, value, color }) => (
              <li key={id} className="flex items-center gap-3 py-2.5">
                <span className="size-3 shrink-0 rounded-sm" style={{ backgroundColor: color }} />
                <span className="flex-1 truncate">{name}</span>
                <span className="text-muted tabular-nums">{percent(value, total)}</span>
                <span className="min-w-24 text-right font-medium tabular-nums">{format(value)}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Card>
  );
}
