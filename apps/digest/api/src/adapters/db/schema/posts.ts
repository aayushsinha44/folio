import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

const timestamp = () => integer({ mode: "timestamp_ms" });

/** An article to read. Its address identifies it, so it is saved once. */
export const posts = sqliteTable("posts", {
  url: text().primaryKey(),
  /** The id of a source in `src/sources`. */
  sourceId: text().notNull(),
  title: text().notNull(),
  summary: text(),
  /** Empty when the source does not say. */
  publishedAt: timestamp(),
  /** When we found it. */
  createdAt: timestamp()
    .notNull()
    .$defaultFn(() => new Date()),
});
