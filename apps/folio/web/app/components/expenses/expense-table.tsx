import { type BookDetails, type ExpensePage, formatMoney, trackBudgets } from "@folio/shared";
import { Card } from "@foundry/ui";
import { CalendarDays, Coins, ReceiptText, Shapes, UserRound } from "lucide-react";
import type { ReactNode } from "react";
import { countExpenses } from "../../lib/count-expenses";
import { ExpenseRow } from "./expense-row";

function Heading({ icon, className = "", children }: { icon: ReactNode; className?: string; children: string }) {
  return (
    <th className={`px-3 py-3 font-medium first:pl-5 last:pr-5 ${className}`}>
      <span className="inline-flex items-center gap-1.5 [&>svg]:size-3.5">
        {icon}
        {children}
      </span>
    </th>
  );
}

/**
 * One page of expenses, above the count and total of all that match. On a phone, the category and
 * the person move under the name.
 */
export function ExpenseTable({ page, book }: { page: ExpensePage; book: BookDetails }) {
  const { expenses, count, total, totalsFromHere } = page;
  const budgetUse = totalsFromHere && trackBudgets(book.budgets, expenses, totalsFromHere);

  return (
    <Card flush>
      <table className="w-full text-sm">
        <thead className="border-b border-line text-left text-muted">
          <tr>
            <Heading icon={<CalendarDays />} className="hidden sm:table-cell">
              Date
            </Heading>
            <Heading icon={<ReceiptText />} className="pl-5 sm:pl-3">
              Name
            </Heading>
            <Heading icon={<Shapes />} className="hidden sm:table-cell">
              Category
            </Heading>
            <Heading icon={<UserRound />} className="hidden sm:table-cell">
              Paid by
            </Heading>
            <Heading icon={<Coins />} className="text-right">
              Amount
            </Heading>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {expenses.map((expense) => (
            <ExpenseRow key={expense.id} expense={expense} book={book} use={budgetUse?.get(expense.id)} />
          ))}
        </tbody>
      </table>
      <p className="flex justify-between rounded-b-xl border-t border-line bg-subtle px-5 py-3 text-sm">
        <span className="text-muted">
          {countExpenses(count)}
        </span>
        <span className="font-semibold tabular-nums">{formatMoney(total, book.currency)}</span>
      </p>
    </Card>
  );
}
