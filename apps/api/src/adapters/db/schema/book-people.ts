import { roles } from "@expense/shared";
import { index, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";
import { timestamps } from "./columns";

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
    ...timestamps,
  },
  (table) => [
    uniqueIndex("book_people_book_user").on(table.bookId, table.userId),
    index("book_people_user_id").on(table.userId),
  ],
);
