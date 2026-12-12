import { type BudgetUse, type Currency, formatMoney } from "@expense/shared";
import { Toast } from "@expense/ui";
import { TriangleAlert } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router";
import { budgetName, isOver } from "../../lib/budget";

type Props = { uses: BudgetUse[]; currency: Currency; period: string };

/** Says which budgets are over. Once dismissed, it stays away until another budget goes over. */
export function OverBudgetToast({ uses, currency, period }: Props) {
  const over = uses.filter(isOver);
  const key = `over-budget ${period} ${over.map(({ targetId }) => targetId).join(" ")}`;
  const { search } = useLocation();
  const [visible, setVisible] = useState(false);

  useEffect(() => setVisible(sessionStorage.getItem(key) === null), [key]);

  if (over.length === 0 || !visible) return null;

  const dismiss = () => {
    sessionStorage.setItem(key, "dismissed");
    setVisible(false);
  };

  return (
    <Toast icon={<TriangleAlert />} title={`Over budget for ${period}`} onClose={dismiss}>
      <ul>
        {over.map((use) => (
          <li key={use.targetId}>
            {budgetName(use)} by {formatMoney(use.spent - use.amount, currency)}
          </li>
        ))}
      </ul>
      <Link
        to={{ pathname: "../budgets", search }}
        className="mt-1 inline-block font-medium text-brand-ink hover:underline"
      >
        See budgets
      </Link>
    </Toast>
  );
}
