import { integer } from "drizzle-orm/sqlite-core";

export const timestamp = () => integer({ mode: "timestamp_ms" });

export const timestamps = {
  createdAt: timestamp().notNull(),
  updatedAt: timestamp().notNull(),
};
