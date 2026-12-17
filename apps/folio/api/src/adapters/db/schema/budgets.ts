import { budgetKinds, DEFAULT_ALERTS } from "@folio/shared";
import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { timestamps } from "@foundry/auth";

/** A spending limit for each period of a book. Each thing can have one. */
export const budgets = sqliteTable(
  "budgets",
  {
    /** What it limits: the id of the book itself, a category, a person or a tag. `kind` says which. */
    targetId: text().primaryKey(),
    kind: text({ enum: budgetKinds }).notNull(),
    bookId: text().notNull(),
    /** In the smallest unit of the book's currency. */
    amount: integer().notNull(),
    /** The percentages at which people are emailed. */
    alertAt: text({ mode: "json" }).$type<number[]>().notNull().default(DEFAULT_ALERTS),
    ...timestamps,
  },
  (table) => [index("budgets_book_id").on(table.bookId)],
);
