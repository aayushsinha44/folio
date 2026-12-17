import { sql } from "drizzle-orm";
import { sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";
import { timestamps } from "@foundry/auth";

/** Created by typing a new name. Each book has its own, and "Grocery" and "grocery" are the same. */
export const categories = sqliteTable(
  "categories",
  {
    id: text().primaryKey(),
    bookId: text().notNull(),
    name: text().notNull(),
    ...timestamps,
  },
  (table) => [uniqueIndex("categories_book_name").on(table.bookId, sql`lower(${table.name})`)],
);
