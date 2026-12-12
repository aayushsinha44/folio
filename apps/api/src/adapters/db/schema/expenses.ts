import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { timestamps } from "./columns";

export const expenses = sqliteTable(
  "expenses",
  {
    id: text().primaryKey(),
    bookId: text().notNull(),
    name: text().notNull(),
    /** In the smallest unit of the book's currency: 12550 is ₹125.50. */
    amount: integer().notNull(),
    categoryId: text().notNull(),
    /** The day it happened, as YYYY-MM-DD. Decides which period it counts in. */
    date: text().notNull(),
    /** A user id, or an invite id until that person joins. */
    paidBy: text().notNull(),
    /** The user who entered it. */
    createdBy: text().notNull(),
    ...timestamps,
  },
  (table) => [index("expenses_book_date").on(table.bookId, table.date)],
);
