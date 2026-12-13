import { asc, eq } from "drizzle-orm";
import type { LabelKind, LabelRepository } from "../../application/ports/label-repository";
import type { Db } from "./db";
import { insertMany } from "./insert-many";
import { categories, tags } from "./schema";

const tables = { categories, tags };

export class DrizzleLabelRepository implements LabelRepository {
  constructor(private db: Db) {}

  async names(kind: LabelKind, bookId: string) {
    return (await this.list(kind, bookId)).map(({ name }) => name);
  }

  async findOrCreate(kind: LabelKind, bookId: string, names: string[]) {
    const existing = await this.list(kind, bookId);
    const ids = new Map(existing.map(({ id, name }) => [name.toLowerCase(), id]));
    const wanted = new Map(names.map((name) => [name.toLowerCase(), name]));
    const created = [...wanted]
      .filter(([key]) => !ids.has(key))
      .map(([, name]) => ({ id: crypto.randomUUID(), bookId, name }));

    if (created.length > 0) await insertMany(this.db, tables[kind], created);
    for (const { id, name } of created) ids.set(name.toLowerCase(), id);

    return new Map([...wanted.keys()].map((key) => [key, ids.get(key)!]));
  }

  private list(kind: LabelKind, bookId: string) {
    const table = tables[kind];
    return this.db
      .select({ id: table.id, name: table.name })
      .from(table)
      .where(eq(table.bookId, bookId))
      .orderBy(asc(table.name));
  }
}
