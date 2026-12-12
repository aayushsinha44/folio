import { integer } from "drizzle-orm/sqlite-core";

export const timestamp = () => integer({ mode: "timestamp_ms" });

const now = () => new Date();

export const timestamps = {
  createdAt: timestamp().notNull().$defaultFn(now),
  updatedAt: timestamp().notNull().$defaultFn(now).$onUpdateFn(now),
};
