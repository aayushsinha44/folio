import { currencies, periods } from "@expense/shared";
import { sqliteTable, text } from "drizzle-orm/sqlite-core";
import { timestamps } from "./columns";

/** Something people track expenses for, such as "Home" or "Goa trip". */
export const books = sqliteTable("books", {
  id: text().primaryKey(),
  name: text().notNull(),
  currency: text({ enum: currencies }).notNull(),
  period: text({ enum: periods }).notNull(),
  ...timestamps,
});
