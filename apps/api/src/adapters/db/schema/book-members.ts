import { roles } from "@expense/shared";
import { index, primaryKey, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { timestamps } from "./columns";

/** Who can use a book. An admin has no extra powers yet. */
export const bookMembers = sqliteTable(
  "book_members",
  {
    bookId: text().notNull(),
    userId: text().notNull(),
    role: text({ enum: roles }).notNull(),
    ...timestamps,
  },
  (table) => [
    primaryKey({ columns: [table.bookId, table.userId] }),
    index("book_members_user_id").on(table.userId),
  ],
);
