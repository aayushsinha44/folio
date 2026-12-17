import { currencies } from "@folio/shared";
import { userColumns } from "@foundry/auth";
import { sqliteTable, text } from "drizzle-orm/sqlite-core";

export const users = sqliteTable("users", {
  ...userColumns,
  /** The default for new books. */
  currency: text({ enum: currencies }),
});
