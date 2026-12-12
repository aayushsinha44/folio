import { getTableColumns, type InferInsertModel, sql } from "drizzle-orm";
import type { SQLiteTable } from "drizzle-orm/sqlite-core";
import type { Db } from "./db";

/**
 * Inserts any number of rows with one statement. D1 allows only 100 values in a statement, so the
 * rows are sent as a single JSON value.
 */
export function insertMany<T extends SQLiteTable>(db: Db, table: T, rows: InferInsertModel<T>[]) {
  const columns = Object.entries(getTableColumns(table));
  const values = rows.map((row) =>
    columns.map(([key, column]) => {
      const value = (row as Record<string, unknown>)[key] ?? column.defaultFn?.() ?? column.default ?? null;
      return value === null ? null : column.mapToDriverValue(value);
    }),
  );
  const cells = columns.map((_, index) => sql.raw(`json_extract(value, '$[${index}]')`));

  // "where true" lets SQLite tell a following "on conflict" apart from a join.
  return db
    .insert(table)
    .select(sql`select ${sql.join(cells, sql`, `)} from json_each(${JSON.stringify(values)}) where true`);
}
