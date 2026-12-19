import { timestamp, timestamps } from "@foundry/auth";
import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

/** One video with what is said about it. Each platform it goes to is a row in `post_targets`. */
export const posts = sqliteTable(
  "posts",
  {
    id: text().primaryKey(),
    userId: text().notNull(),
    videoId: text().notNull(),
    thumbnailId: text(),
    title: text().notNull(),
    description: text().notNull(),
    tags: text({ mode: "json" }).$type<string[]>().notNull(),
    madeWithAi: integer({ mode: "boolean" }).notNull(),
    /** When it goes out. Null for a draft. */
    publishAt: timestamp(),
    ...timestamps,
  },
  (table) => [
    // In the order posts are listed, so that a page reads only its own rows.
    index("posts_user_created").on(table.userId, table.createdAt, table.id),
  ],
);
