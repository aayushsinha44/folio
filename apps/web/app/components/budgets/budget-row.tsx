import { type BudgetUse, type Currency, formatMoney } from "@expense/shared";
import { Chip, Meter } from "@expense/ui";
import { Link, useLocation } from "react-router";
import { budgetColor, budgetName, isOver, marginOf } from "../../lib/budget";

const kindNames = { overall: "Everything", category: "Category", person: "Person", tag: "Tag" };

/** One budget in full. The whole row opens it for editing. */
export function BudgetRow({ use, currency }: { use: BudgetUse; currency: Currency }) {
  const { search } = useLocation();
  const margin = marginOf(use, currency);

  return (
    <li>
      <Link
        to={{ pathname: use.targetId, search }}
        prefetch="intent"
        className="grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-3 px-5 py-4 text-sm hover:bg-subtle sm:grid-cols-[1fr_2fr_7rem]"
      >
        <span className="flex min-w-0 items-center gap-2">
          <span className="truncate font-medium">{budgetName(use)}</span>
          <Chip>{kindNames[use.kind]}</Chip>
        </span>
        <span className="order-last col-span-2 space-y-1.5 sm:order-none sm:col-span-1">
          <Meter label={budgetName(use)} ratio={use.ratio} color={budgetColor(use.ratio)} />
          <span className="flex justify-between gap-3 text-xs text-muted tabular-nums">
            <span>
              {formatMoney(use.spent, currency)} of {formatMoney(use.amount, currency)}
            </span>
            <span>{Math.round(use.ratio * 100)}% used</span>
          </span>
        </span>
        <span className={`text-right tabular-nums ${isOver(use) ? "text-danger-ink" : ""}`}>
          <span className="block font-medium">{margin.amount}</span>
          <span className={`block text-xs ${isOver(use) ? "" : "text-muted"}`}>{margin.percent}</span>
        </span>
      </Link>
    </li>
  );
}
