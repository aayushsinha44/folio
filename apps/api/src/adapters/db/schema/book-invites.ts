import { index, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { timestamp, timestamps } from "./columns";

/** A person who has not joined yet. The link works once: joining deletes the row. */
export const bookInvites = sqliteTable(
  "book_invites",
  {
    id: text().primaryKey(),
    bookId: text().notNull(),
    name: text().notNull(),
    token: text().notNull().unique(),
    createdBy: text().notNull(),
    expiresAt: timestamp().notNull(),
    ...timestamps,
  },
  (table) => [index("book_invites_book_id").on(table.bookId)],
);
