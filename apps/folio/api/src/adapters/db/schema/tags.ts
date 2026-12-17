import { sql } from "drizzle-orm";
import { sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";
import { timestamps } from "@foundry/auth";

/** Works like a category, but an expense can have several. */
export const tags = sqliteTable(
  "tags",
  {
    id: text().primaryKey(),
    bookId: text().notNull(),
    name: text().notNull(),
    ...timestamps,
  },
  (table) => [uniqueIndex("tags_book_name").on(table.bookId, sql`lower(${table.name})`)],
);
