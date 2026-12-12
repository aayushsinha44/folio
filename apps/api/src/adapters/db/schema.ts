import { currencies } from "@expense/shared";
import { sqliteTable, text } from "drizzle-orm/sqlite-core";

export const books = sqliteTable("books", {
  id: text().primaryKey(),
  name: text().notNull(),
  currency: text({ enum: currencies }).notNull(),
  createdAt: text("created_at").notNull(),
});
