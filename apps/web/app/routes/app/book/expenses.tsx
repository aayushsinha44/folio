import { measureBudgets } from "@expense/shared";
import { buttonClass, EmptyState } from "@expense/ui";
import { Plus, ReceiptText } from "lucide-react";
import { Link, Outlet, useLocation } from "react-router";
import { PeriodNav } from "../../../components/books/period-nav";
import { BudgetSummary } from "../../../components/budgets/budget-summary";
import { OverBudgetToast } from "../../../components/budgets/over-budget-toast";
import { ExpenseTable } from "../../../components/expenses/expense-table";
import { useBook } from "../../../lib/book";
import { keepUnderModal } from "../../../lib/pages";
import { loadPeriod } from "../../../lib/period.server";
import type { Route } from "./+types/expenses";

export const loader = ({ request, context }: Route.LoaderArgs) => loadPeriod(request, context);

export const shouldRevalidate = keepUnderModal;

export default function Expenses({ loaderData: { view, expenses } }: Route.ComponentProps) {
  const book = useBook();
  const { search } = useLocation();
  const uses = measureBudgets(book.budgets, expenses);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <PeriodNav {...view} />
        <Link to={{ pathname: "new", search }} prefetch="render" className={buttonClass()}>
          <Plus className="size-4" />
          Add expense
        </Link>
      </div>
      <BudgetSummary uses={uses} currency={book.currency} />
      {expenses.length > 0 ? (
        <ExpenseTable expenses={expenses} book={book} />
      ) : (
        <EmptyState
          icon={<ReceiptText />}
          title="No expenses here yet"
          text={`Nothing was added for ${view.label}. Add the first one to start tracking.`}
        />
      )}
      <OverBudgetToast uses={uses} currency={book.currency} period={view.label} />
      <Outlet />
    </div>
  );
}
