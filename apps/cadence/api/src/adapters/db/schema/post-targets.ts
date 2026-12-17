import { platformIds, targetStatuses } from "@cadence/shared";
import { timestamp, timestamps } from "@foundry/auth";
import { index, integer, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";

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
    status: text({ enum: targetStatuses }).notNull(),
    /** When the scheduler took it, to notice a run that stopped half-way. */
    startedAt: timestamp(),
    /** Failed attempts that are worth trying again, such as the platform being down. */
    attempts: integer().notNull().default(0),
    /** Instagram's container while it processes the video. */
    containerId: text(),
    /** The platform's id and address for the post, once published. */
    externalId: text(),
    url: text(),
    /** Why it failed, in words the user can act on. */
    error: text(),
    ...timestamps,
  },
  (table) => [
    uniqueIndex("post_targets_post_channel").on(table.postId, table.channelId),
    index("post_targets_channel_id").on(table.channelId),
    index("post_targets_status").on(table.status),
  ],
);
