import { platformIds } from "@cadence/shared";
import { timestamps } from "@foundry/auth";
import { sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";

/** A post on one platform. `settings` is that platform's own, checked by its schema in shared. */
export const postTargets = sqliteTable(
  "post_targets",
  {
    id: text().primaryKey(),
    postId: text().notNull(),
    platform: text({ enum: platformIds }).notNull(),
    settings: text({ mode: "json" }).$type<Record<string, unknown>>().notNull(),
    status: text({ enum: ["draft"] }).notNull(),
    ...timestamps,
  },
  (table) => [uniqueIndex("post_targets_post_platform").on(table.postId, table.platform)],
);
