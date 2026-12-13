import { z } from "zod";
import { currencies } from "./currency";
import { periods } from "./period";

/** Expense names can be longer, because imported ones often are. */
export const MAX_EXPENSE_NAME = 200;

export const text = (message: string, max = 80) =>
  z.string().trim().min(1, message).max(max, `Use ${max} characters or fewer`);

export const amount = z
  .int("Enter an amount such as 250 or 99.50")
  .positive("Enter an amount above zero");

export const profileSchema = z.object({
  name: text("Enter your name"),
  currency: z.enum(currencies),
});

export const newBookSchema = z.object({
  name: text("Enter a name for the book"),
  currency: z.enum(currencies),
  period: z.enum(periods),
  /** For the whole book. Null for no budget. */
  budget: amount.nullable(),
});

/** The currency cannot change, because amounts are not converted. Budgets are saved on their own. */
export const bookChangesSchema = newBookSchema.omit({ currency: true, budget: true });

const level = z.int().min(1, "Enter a percentage above zero").max(1000, "Use 1000% or less");

/** Percentages of a budget, each once and from low to high. */
export const alertLevels = z
  .array(level)
  .max(10, "Use 10 alerts or fewer")
  .transform((levels) => [...new Set(levels)].sort((a, b) => a - b));

export const emailChoicesSchema = z.object({ budgetAlerts: z.boolean() });

export const budgetSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("overall"), amount, alertAt: alertLevels }),
  z.object({ kind: z.literal("category"), name: text("Choose or create a category"), amount, alertAt: alertLevels }),
  z.object({ kind: z.literal("person"), personId: z.string().min(1, "Choose a person"), amount, alertAt: alertLevels }),
  z.object({ kind: z.literal("tag"), name: text("Choose or create a tag"), amount, alertAt: alertLevels }),
]);

export const newPersonSchema = z.object({ name: text("Enter the person's name") });

export const inviteEmailSchema = z.object({
  email: z.string().trim().pipe(z.email("Enter an email address")),
});

export const expenseSchema = z.object({
  name: text("Enter what the expense was for", MAX_EXPENSE_NAME),
  amount,
  category: text("Choose or create a category"),
  tags: z.array(text("A tag cannot be empty")).max(10, "Use 10 tags or fewer"),
  paidBy: z.string().min(1, "Choose who paid"),
  date: z.iso.date("Enter the date"),
});

export const dateRangeSchema = z.object({
  from: z.iso.date().optional(),
  to: z.iso.date().optional(),
});

/** `paidBy` is a person's id. `after` is the id of the last expense on the page before. */
export const expenseQuerySchema = dateRangeSchema.extend({
  paidBy: z.string().optional(),
  category: z.string().optional(),
  tag: z.string().optional(),
  after: z.string().optional(),
});

export type Profile = z.infer<typeof profileSchema>;
export type NewBook = z.infer<typeof newBookSchema>;
export type BookChanges = z.infer<typeof bookChangesSchema>;
export type EmailChoices = z.infer<typeof emailChoicesSchema>;
export type BudgetInput = z.infer<typeof budgetSchema>;
export type ExpenseQuery = z.infer<typeof expenseQuerySchema>;
export type ExpenseFilter = Omit<ExpenseQuery, "after">;
export type ExpenseInput = z.infer<typeof expenseSchema>;
