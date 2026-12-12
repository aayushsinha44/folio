import { type BudgetUse, type Currency, formatMoney } from "@expense/shared";
import { Meter } from "@expense/ui";
import { budgetColor, budgetName, isOver, marginOf } from "../../lib/budget";

/** One budget in short: how much is spent, and what is left or over. */
export function BudgetMeter({ use, currency }: { use: BudgetUse; currency: Currency }) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <span className="truncate font-medium">{budgetName(use)}</span>
        <span className={`whitespace-nowrap ${isOver(use) ? "font-medium text-danger-ink" : "text-muted"}`}>
          {marginOf(use, currency).amount}
        </span>
      </div>
      <Meter label={budgetName(use)} ratio={use.ratio} color={budgetColor(use.ratio)} />
      <p className="text-xs text-muted tabular-nums">
        {formatMoney(use.spent, currency)} of {formatMoney(use.amount, currency)}
      </p>
    </div>
  );
}
