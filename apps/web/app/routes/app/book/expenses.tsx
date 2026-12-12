import type { Expense } from "@expense/shared";
import { buttonClass } from "@expense/ui";
import { Link } from "react-router";
import { PeriodNav } from "../../../components/books/period-nav";
import { ExpenseList } from "../../../components/expenses/expense-list";
import { load } from "../../../lib/api.server";
import { bookContext, useBook } from "../../../lib/book";
import { viewPeriod } from "../../../lib/view-period";
import type { Route } from "./+types/expenses";

export async function loader({ request, context }: Route.LoaderArgs) {
  const book = context.get(bookContext);
  const { view, query } = viewPeriod(request, context, book);
  return { view, expenses: await load<Expense[]>(request, `/api/books/${book.id}/expenses?${query}`) };
}

export default function Expenses({ loaderData: { view, expenses } }: Route.ComponentProps) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <PeriodNav {...view} />
        <Link to="expenses/new" className={buttonClass()}>
          Add expense
        </Link>
      </div>
      <ExpenseList expenses={expenses} book={useBook()} />
    </div>
  );
}
