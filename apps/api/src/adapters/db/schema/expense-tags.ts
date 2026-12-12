import { index, primaryKey, sqliteTable, text } from "drizzle-orm/sqlite-core";

/** Which tags an expense has. */
export const expenseTags = sqliteTable(
  "expense_tags",
  {
    expenseId: text().notNull(),
    tagId: text().notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.expenseId, table.tagId] }),
    index("expense_tags_tag_id").on(table.tagId),
  ],
);
