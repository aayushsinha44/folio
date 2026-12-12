import { measureBudgets } from "@expense/shared";
import { buttonClass, EmptyState } from "@expense/ui";
import { Plus, Target } from "lucide-react";
import { Link, Outlet, useLocation } from "react-router";
import { PeriodNav } from "../../../../components/books/period-nav";
import { BudgetTable } from "../../../../components/budgets/budget-table";
import { useBook } from "../../../../lib/book";
import { perPeriod } from "../../../../lib/budget";
import { keepUnderModal } from "../../../../lib/pages";
import { loadPeriod } from "../../../../lib/period.server";
import type { Route } from "./+types/budgets";

export const loader = ({ request, context }: Route.LoaderArgs) => loadPeriod(request, context);

export const shouldRevalidate = keepUnderModal;

export default function Budgets({ loaderData: { view, expenses } }: Route.ComponentProps) {
  const { budgets, currency, period } = useBook();
  const { search } = useLocation();

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <PeriodNav {...view} />
        <Link to={{ pathname: "new", search }} prefetch="render" className={buttonClass()}>
          <Plus className="size-4" />
          Add budget
        </Link>
      </div>
      {budgets.length > 0 ? (
        <BudgetTable
          title={`Limits ${perPeriod[period]}`}
          uses={measureBudgets(budgets, expenses)}
          currency={currency}
        />
      ) : (
        <EmptyState
          icon={<Target />}
          title="No budgets yet"
          text="Set a limit for the whole book, a category, a person or a tag, and see when you get close to it."
        />
      )}
      <Outlet />
    </div>
  );
}
