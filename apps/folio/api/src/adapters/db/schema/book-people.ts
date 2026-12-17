import { roles } from "@folio/shared";
import { index, integer, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";
import { timestamps } from "@foundry/auth";

/**
 * Everyone who can be picked as "paid by" in a book.
 * With a user, they have joined and can open the book. With an invite token, they can join using
 * their link. With neither, expenses are only recorded for them.
 */
export const bookPeople = sqliteTable(
  "book_people",
  {
    id: text().primaryKey(),
    bookId: text().notNull(),
    name: text().notNull(),
    userId: text(),
    inviteToken: text().unique(),
    role: text({ enum: roles }).notNull(),
    /** Whether this person wants budget alerts by email. Only used once they have joined. */
    budgetAlerts: integer({ mode: "boolean" }).notNull().default(true),
    ...timestamps,
  },
  (table) => [
    uniqueIndex("book_people_book_user").on(table.bookId, table.userId),
    index("book_people_user_id").on(table.userId),
  ],
);
