import { z } from "zod";
import { currencies } from "./currency";
import { periods } from "./period";

const text = (message: string) => z.string().trim().min(1, message).max(80, "Use 80 characters or fewer");

export const profileSchema = z.object({
  name: text("Enter your name"),
  currency: z.enum(currencies),
});

export const newBookSchema = z.object({
  name: text("Enter a name for the book"),
  currency: z.enum(currencies),
  period: z.enum(periods),
});

/** The currency cannot change, because amounts are not converted. */
export const bookChangesSchema = newBookSchema.omit({ currency: true });

export const newPersonSchema = z.object({ name: text("Enter the person's name") });

export const expenseSchema = z.object({
  name: text("Enter what the expense was for"),
  amount: z.int("Enter an amount such as 250 or 99.50").positive("Enter an amount above zero"),
  category: text("Choose or create a category"),
  tags: z.array(text("A tag cannot be empty")).max(10, "Use 10 tags or fewer"),
  paidBy: z.string().min(1, "Choose who paid"),
  date: z.iso.date("Enter the date"),
});

export const dateRangeSchema = z.object({
  from: z.iso.date().optional(),
  to: z.iso.date().optional(),
});

export type Profile = z.infer<typeof profileSchema>;
export type NewBook = z.infer<typeof newBookSchema>;
export type BookChanges = z.infer<typeof bookChangesSchema>;
export type ExpenseInput = z.infer<typeof expenseSchema>;
