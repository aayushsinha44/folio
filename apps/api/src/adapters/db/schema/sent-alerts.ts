import { integer, primaryKey, sqliteTable, text } from "drizzle-orm/sqlite-core";

/**
 * Budget alerts that were emailed, so each level is sent once for each period. The amount is part
 * of the key, so a changed budget starts again.
 */
export const sentAlerts = sqliteTable(
  "sent_alerts",
  {
    targetId: text().notNull(),
    /** The first day of the period, or empty for a book without periods. */
    periodStart: text().notNull(),
    amount: integer().notNull(),
    /** The percentage that was reached. */
    level: integer().notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.targetId, table.periodStart, table.amount, table.level] }),
  ],
);
