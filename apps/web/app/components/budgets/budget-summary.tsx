import type { BudgetUse, Currency } from "@expense/shared";
import { Card } from "@expense/ui";
import { Link, useLocation } from "react-router";
import { BudgetMeter } from "./budget-meter";

const SHOWN = 4;

/** The budgets closest to their limit, for the period being looked at. */
export function BudgetSummary({ uses, currency }: { uses: BudgetUse[]; currency: Currency }) {
  const { search } = useLocation();
  if (uses.length === 0) return null;

  const closest = uses.toSorted((a, b) => b.ratio - a.ratio).slice(0, SHOWN);

  return (
    <Card>
      <div className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
        {closest.map((use) => (
          <BudgetMeter key={use.targetId} use={use} currency={currency} />
        ))}
      </div>
      {uses.length > SHOWN && (
        <Link
          to={{ pathname: "../budgets", search }}
          className="mt-5 inline-block text-sm font-medium text-brand-ink hover:underline"
        >
          See all {uses.length} budgets
        </Link>
      )}
    </Card>
  );
}
