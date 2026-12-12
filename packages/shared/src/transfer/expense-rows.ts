import type { BookDetails } from "../book";
import type { Expense } from "../expense";
import { type ImportedExpense, importedExpenseSchema } from "./schemas";

export type Row = Record<string, string>;
export type RowError = { line: number; message: string };

/** The columns of an exported file, and other headings that are understood when importing. */
const headings = {
  date: ["Date", "Transaction date"],
  name: ["Name", "Expense", "Description", "Item", "Details"],
  amount: ["Amount", "Price", "Cost"],
  category: ["Category"],
  tags: ["Tags", "Tag"],
  paidBy: ["Paid by", "Spent by", "Spender", "Person"],
} satisfies Record<keyof ImportedExpense, string[]>;

type Field = keyof typeof headings;
const fields = Object.keys(headings) as Field[];
const optional: Field[] = ["tags", "paidBy"];

export function toRows(expenses: Expense[], { people }: BookDetails): Row[] {
  const names = new Map(people.map(({ id, name }) => [id, name]));

  return expenses.map((expense) => ({
    Date: expense.date,
    Name: expense.name,
    Amount: String(expense.amount / 100),
    Category: expense.category,
    Tags: expense.tags.join(", "),
    "Paid by": names.get(expense.paidBy) ?? "",
  }));
}

const months = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
const pad = (value: number) => String(value).padStart(2, "0");

/** Reads 2026-12-31, 31/12/2026 and 31 Dec 2026. `dayFirst` decides what 1/2/2026 means. */
function readDate(text: string, dayFirst: boolean) {
  const [a = "", b = "", c = ""] = text.trim().split(/[\s/.,-]+/);
  if (a.length === 4) return `${a}-${pad(Number(b))}-${pad(Number(c))}`;

  const monthOf = (part: string) => months.indexOf(part.slice(0, 3).toLowerCase()) + 1;
  const named = monthOf(a) ? [b, monthOf(a)] : monthOf(b) ? [a, monthOf(b)] : undefined;
  const [day, month] = named ?? (dayFirst ? [a, b] : [b, a]);
  return `${c.length === 2 ? `20${c}` : c}-${pad(Number(month))}-${pad(Number(day))}`;
}

/** Reads amounts such as "₹1,250.50". */
function readAmount(text: string) {
  const number = text.replace(/[^\d.-]/g, "");
  return /^\d+(\.\d{1,2})?$/.test(number) ? Math.round(Number(number) * 100) : Number.NaN;
}

const messages: Partial<Record<Field, string>> = {
  date: "The date is not valid",
  amount: "The amount is not valid",
};

type Options = { dayFirst: boolean; defaultPayer: string };

/** Turns the rows of a file into expenses, and lists every row that cannot be read. */
export function readRows(rows: Row[], { dayFirst, defaultPayer }: Options) {
  const columns = Object.keys(rows[0] ?? {});
  const columnOf = (field: Field) =>
    columns.find((column) =>
      headings[field].some((heading) => heading.toLowerCase() === column.trim().toLowerCase()),
    );
  const found = new Map(fields.map((field) => [field, columnOf(field)]));
  const missing = fields.filter((field) => !optional.includes(field) && !found.get(field));

  const expenses: ImportedExpense[] = [];
  const errors: RowError[] = [];
  if (rows.length > 0 && missing.length > 0) {
    const names = missing.map((field) => headings[field][0]).join(", ");
    return { expenses, errors: [{ line: 1, message: `These columns are missing: ${names}` }] };
  }

  rows.forEach((row, index) => {
    const cell = (field: Field) => row[found.get(field) ?? ""]?.trim() ?? "";
    const result = importedExpenseSchema.safeParse({
      date: readDate(cell("date"), dayFirst),
      name: cell("name"),
      amount: readAmount(cell("amount")),
      category: cell("category"),
      tags: cell("tags").split(/[,;]/).map((tag) => tag.trim()).filter(Boolean),
      paidBy: cell("paidBy") || defaultPayer,
    });

    if (result.success) return expenses.push(result.data);
    const [issue] = result.error.issues;
    const message = messages[issue?.path[0] as Field] ?? issue?.message ?? "This row is not valid";
    // The first line of the file holds the headings.
    errors.push({ line: index + 2, message });
  });

  return { expenses, errors };
}
