import { z } from "zod";
import { budgetKinds, DEFAULT_ALERTS } from "../budget";
import { currencies } from "../currency";
import { periods } from "../period";
import { alertLevels, amount, MAX_EXPENSE_NAME, text } from "../schemas";

export const MAX_IMPORTED_EXPENSES = 2000;

/** An expense in a file. People, categories and tags are names, not ids. */
export const importedExpenseSchema = z.object({
  date: z.iso.date(),
  name: text("The name is missing", MAX_EXPENSE_NAME),
  amount,
  category: text("The category is missing"),
  tags: z.array(text("A tag cannot be empty")).max(10, "Use 10 tags or fewer"),
  paidBy: text("The person who paid is missing"),
});

export const expenseImportSchema = z.object({
  expenses: z
    .array(importedExpenseSchema)
    .min(1, "The file has no expenses")
    .max(MAX_IMPORTED_EXPENSES, `Import up to ${MAX_IMPORTED_EXPENSES} expenses at a time`),
});

const names = z.array(text("A name cannot be empty")).max(500);

/** Everything about a book except its expenses. Budgets refer to what they limit by name. */
export const bookSettingsSchema = z.object({
  // The second is from files exported before the app was called Folio.
  type: z.enum(
    ["folio-book-settings", "expense-book-settings"],
    "This is not a settings file from this app",
  ),
  version: z.literal(1),
  name: text("The name is missing"),
  currency: z.enum(currencies),
  period: z.enum(periods),
  people: names,
  categories: names,
  tags: names,
  budgets: z
    .array(z.object({
        kind: z.enum(budgetKinds),
        name: z.string().trim().nullable(),
        amount,
        alertAt: alertLevels.default(DEFAULT_ALERTS),
      }))
    .max(500),
});

export type ImportedExpense = z.infer<typeof importedExpenseSchema>;
export type ImportResult = { added: number; skipped: number };
export type BookSettings = z.infer<typeof bookSettingsSchema>;
