import { type BookDetails, type BudgetUse, type Expense, formatMoney } from "@expense/shared";
import { Chip } from "@expense/ui";
import { Link, useLocation } from "react-router";
import { budgetColor, describeUse } from "../../lib/budget";
import { colorsOf } from "../../lib/series";

const cell = "px-3 py-3 align-middle first:pl-5 last:pr-5";

const showDate = (date: string, year?: "numeric") =>
  new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year, timeZone: "UTC" }).format(
    new Date(date),
  );

type Props = { expense: Expense; book: BookDetails; use?: BudgetUse };

/** The whole row opens the expense. The edge shows how full its budget was after this expense. */
export function ExpenseRow({ expense, book, use }: Props) {
  const { id, name, amount, tags, date } = expense;
  const { search } = useLocation();
  const person = book.people.find((someone) => someone.id === expense.paidBy);
  const category = <Chip tone="brand">{expense.category}</Chip>;
  const paidBy = <Chip dot={colorsOf(book.people).get(expense.paidBy)}>{person?.name}</Chip>;

  return (
    <tr
      className="relative hover:bg-subtle"
      style={use && { boxShadow: `inset 4px 0 ${budgetColor(use.ratio)}` }}
    >
      <td className={`${cell} hidden whitespace-nowrap text-muted sm:table-cell`}>
        {showDate(date, "numeric")}
      </td>
      <td className={`${cell} w-full max-w-0 pl-5 sm:pl-3`}>
        <Link
          to={{ pathname: `/books/${book.id}/expenses/${id}`, search }}
          prefetch="intent"
          className="block truncate font-medium after:absolute after:inset-0"
        >
          {name}
        </Link>
        {tags.length > 0 && (
          <span className="block truncate text-xs text-muted">{tags.map((tag) => `#${tag}`).join(" ")}</span>
        )}
        <span className="mt-1.5 flex flex-wrap items-center gap-1.5 sm:hidden">
          <span className="text-xs text-muted">{showDate(date)}</span>
          {category}
          {paidBy}
        </span>
      </td>
      <td className={`${cell} hidden sm:table-cell`}>{category}</td>
      <td className={`${cell} hidden sm:table-cell`}>{paidBy}</td>
      <td className={`${cell} text-right font-medium whitespace-nowrap tabular-nums`}>
        {formatMoney(amount, book.currency)}
        {use && (
          <span className="block text-xs font-normal text-muted">{describeUse(use)}</span>
        )}
      </td>
    </tr>
  );
}
