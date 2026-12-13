import { measureBudgets } from "@folio/shared";
import { buttonClass, EmptyState } from "@foundry/ui";
import { Plus, ReceiptText } from "lucide-react";
import { Link, Outlet, useLocation } from "react-router";
import { PeriodNav } from "../../../components/books/period-nav";
import { BudgetSummary } from "../../../components/budgets/budget-summary";
import { OverBudgetToast } from "../../../components/budgets/over-budget-toast";
import { ExpenseFilters } from "../../../components/expenses/expense-filters";
import { ExpensePages } from "../../../components/expenses/expense-pages";
import { ExpenseTable } from "../../../components/expenses/expense-table";
import { useBook } from "../../../lib/book";
import { keepUnderModal } from "../../../lib/pages";
import { loadExpenses } from "../../../lib/period";
import type { Route } from "./+types/expenses";

export const clientLoader = ({ request, params }: Route.ClientLoaderArgs) =>
  loadExpenses(request, params.bookId);

export const shouldRevalidate = keepUnderModal;

export default function Expenses({ loaderData }: Route.ComponentProps) {
  const { view, count, periodTotals, next } = loaderData;
  const book = useBook();
  const { search } = useLocation();
  const isEmpty = periodTotals[book.id] === undefined;
  const uses = measureBudgets(book.budgets, periodTotals);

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
      {!isEmpty && <ExpenseFilters book={book} />}
      {count > 0 && (
        <>
          <ExpenseTable page={loaderData} book={book} />
          <ExpensePages next={next} />
        </>
      )}
      {count === 0 && (
        <EmptyState
          icon={<ReceiptText />}
          title={isEmpty ? "No expenses here yet" : "Nothing matches these filters"}
          text={
            isEmpty
              ? `Nothing was added for ${view.label}. Add the first one to start tracking.`
              : `Other expenses were added for ${view.label}. Change or clear the filters to see them.`
          }
        />
      )}
      <OverBudgetToast uses={uses} currency={book.currency} period={view.label} />
      <Outlet />
    </div>
  );
}
