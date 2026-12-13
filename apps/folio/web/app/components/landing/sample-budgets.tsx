import { Card } from "@foundry/ui";
import { BudgetMeter } from "../budgets/budget-meter";
import { budgets, currency } from "./sample";

export function SampleBudgets() {
  return (
    <Card>
      <h3 className="mb-5 font-semibold">Limits each month</h3>
      <div className="space-y-5">
        {budgets.map((use) => (
          <BudgetMeter key={use.targetId} use={use} currency={currency} />
        ))}
      </div>
    </Card>
  );
}
