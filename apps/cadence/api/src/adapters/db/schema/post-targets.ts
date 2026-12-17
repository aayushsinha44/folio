import { platformIds } from "@cadence/shared";
import { timestamps } from "@foundry/auth";
import { index, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";

/**
 * A post on one channel. `platform` is the channel's, kept so that `settings`, that platform's own,
 * can be read without the channel.
 */
export const postTargets = sqliteTable(
  "post_targets",
  {
    id: text().primaryKey(),
    postId: text().notNull(),
    channelId: text().notNull(),
    platform: text({ enum: platformIds }).notNull(),
    settings: text({ mode: "json" }).$type<Record<string, unknown>>().notNull(),
    status: text({ enum: ["draft"] }).notNull(),
    ...timestamps,
  },
  (table) => [
    uniqueIndex("post_targets_post_channel").on(table.postId, table.channelId),
    index("post_targets_channel_id").on(table.channelId),
  ],
);
