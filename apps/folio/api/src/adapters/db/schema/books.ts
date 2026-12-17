import { currencies, periods } from "@folio/shared";
import { sqliteTable, text } from "drizzle-orm/sqlite-core";
import { timestamps } from "@foundry/auth";

/** Something people track expenses for, such as "Home" or "Goa trip". */
export const books = sqliteTable("books", {
  id: text().primaryKey(),
  name: text().notNull(),
  currency: text({ enum: currencies }).notNull(),
  period: text({ enum: periods }).notNull(),
  ...timestamps,
});
