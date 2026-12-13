import { budgetName, toPercent } from "@folio/shared";
import { Card } from "@foundry/ui";
import { APP_NAME } from "../../lib/app-name";
import { BudgetMeter } from "../budgets/budget-meter";
import { budgets, currency } from "./sample";

const grocery = budgets.find(({ name }) => name === "Grocery")!;

/** What the alert email looks like in an inbox. */
export function SampleAlert() {
  return (
    <Card flush>
      <div className="flex items-center gap-3 border-b border-line px-5 py-4">
        <img src="/icons/icon.svg" alt="" className="size-9 rounded-lg" />
        <div className="min-w-0 flex-1 text-sm">
          <p className="font-medium">{APP_NAME}</p>
          <p className="truncate text-muted">to Asha</p>
        </div>
        <p className="text-xs text-muted">9:00</p>
      </div>
      <div className="space-y-5 p-5">
        <h3 className="text-lg font-semibold">
          {budgetName(grocery)} is at {toPercent(grocery.ratio)}
        </h3>
        <p className="text-sm">Hi Asha, here is where your budgets stand in Home for December 2026.</p>
        <BudgetMeter use={grocery} currency={currency} />
      </div>
    </Card>
  );
}
