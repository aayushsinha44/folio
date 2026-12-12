import type { BudgetUse, Currency } from "@expense/shared";
import { Card, Chip, Emoji } from "@expense/ui";
import { isOver } from "../../lib/budget";
import { BudgetRow } from "./budget-row";

type Props = { title: string; uses: BudgetUse[]; currency: Currency };

/** Every budget, with the ones furthest over their limit first. */
export function BudgetTable({ title, uses, currency }: Props) {
  const over = uses.filter(isOver).length;

  return (
    <Card flush>
      <div className="flex items-center justify-between gap-4 border-b border-line px-5 py-4">
        <h3 className="font-medium">{title}</h3>
        {over > 0 ? (
          <Chip tone="danger">
            {over} of {uses.length} over budget
          </Chip>
        ) : (
          <Chip tone="brand">All within budget <Emoji>🎉</Emoji></Chip>
        )}
      </div>
      <ul className="divide-y divide-line">
        {uses
          .toSorted((a, b) => b.ratio - a.ratio)
          .map((use) => (
            <BudgetRow key={use.targetId} use={use} currency={currency} />
          ))}
      </ul>
    </Card>
  );
}
