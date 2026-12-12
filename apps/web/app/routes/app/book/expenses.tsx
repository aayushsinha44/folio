import type { Expense } from "@expense/shared";
import { buttonClass, EmptyState } from "@expense/ui";
import { Plus, ReceiptText } from "lucide-react";
import { Link, Outlet, useLocation } from "react-router";
import { PeriodNav } from "../../../components/books/period-nav";
import { ExpenseTable } from "../../../components/expenses/expense-table";
import { load } from "../../../lib/api.server";
import { bookContext, useBook } from "../../../lib/book";
import { keepUnderModal } from "../../../lib/pages";
import { viewPeriod } from "../../../lib/view-period";
import type { Route } from "./+types/expenses";

export async function loader({ request, context }: Route.LoaderArgs) {
  const book = context.get(bookContext);
  const { view, query } = viewPeriod(request, context, book);
  return { view, expenses: await load<Expense[]>(request, `/api/books/${book.id}/expenses?${query}`) };
}

export const shouldRevalidate = keepUnderModal;

export default function Expenses({ loaderData: { view, expenses } }: Route.ComponentProps) {
  const book = useBook();
  const { search } = useLocation();

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <PeriodNav {...view} />
        <Link to={{ pathname: "new", search }} prefetch="render" className={buttonClass()}>
          <Plus className="size-4" />
          Add expense
        </Link>
      </div>
      {expenses.length > 0 ? (
        <ExpenseTable expenses={expenses} book={book} />
      ) : (
        <EmptyState
          icon={<ReceiptText />}
          title="No expenses here yet"
          text={`Nothing was added for ${view.label}. Add the first one to start tracking.`}
        />
      )}
      <Outlet />
    </div>
  );
}
