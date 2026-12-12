import type { DateRange, Expense, ExpenseFilter } from "@folio/shared";
import { and, asc, count, desc, eq, gte, inArray, lte, type SQL, sql } from "drizzle-orm";
import { alias, unionAll } from "drizzle-orm/sqlite-core";
import type { ExpenseRecord, ExpenseRepository } from "../../application/ports/expense-repository";
import type { Db } from "./db";
import { insertMany } from "./insert-many";
import { categories, expenses, expenseTags, tags } from "./schema";

/** The id makes the order certain, which paging relies on. */
const newestFirst = [desc(expenses.date), desc(expenses.createdAt), desc(expenses.id)];

const total = sql<number>`sum(${expenses.amount})`;

export class DrizzleExpenseRepository implements ExpenseRepository {
  constructor(private db: Db) {}

  list(bookId: string, range: DateRange) {
    return this.select(this.matching(bookId, range));
  }

  page(bookId: string, filter: ExpenseFilter, size: number, after?: string) {
    return this.select(this.matching(bookId, filter, after), size);
  }

  async spending(bookId: string, filter: ExpenseFilter, after?: string) {
    const where = this.matching(bookId, filter, after);
    const totalsBy = (id: typeof expenses.bookId | typeof expenses.categoryId | typeof expenses.paidBy) =>
      this.db.select({ id: sql<string>`${id}`, total, count: count() }).from(expenses).where(where).groupBy(id);

    const rows = await unionAll(
      totalsBy(expenses.bookId),
      totalsBy(expenses.categoryId),
      totalsBy(expenses.paidBy),
      this.db
        .select({ id: sql<string>`${expenseTags.tagId}`, total, count: count() })
        .from(expenses)
        .innerJoin(expenseTags, eq(expenseTags.expenseId, expenses.id))
        .where(where)
        .groupBy(expenseTags.tagId),
    );

    return {
      count: rows.find(({ id }) => id === bookId)?.count ?? 0,
      totals: Object.fromEntries(rows.map(({ id, total }) => [id, total])),
    };
  }

  async find(bookId: string, id: string) {
    const [expense] = await this.select(and(eq(expenses.bookId, bookId), eq(expenses.id, id)));
    return expense;
  }

  async save({ tagIds, ...expense }: ExpenseRecord) {
    const { id, bookId, createdBy, ...changes } = expense;

    await this.db.batch([
      this.db
        .insert(expenses)
        .values(expense)
        .onConflictDoUpdate({ target: expenses.id, set: changes }),
      this.db.delete(expenseTags).where(eq(expenseTags.expenseId, id)),
      ...tagIds.map((tagId) => this.db.insert(expenseTags).values({ expenseId: id, tagId })),
    ]);
  }

  async addMany(records: ExpenseRecord[]) {
    const links = records.flatMap(({ id, tagIds }) =>
      tagIds.map((tagId) => ({ expenseId: id, tagId })),
    );

    // Expenses of the same day are listed by when they were added, so this keeps their order.
    const now = Date.now();
    const rows = records.map((record, index) => ({ ...record, createdAt: new Date(now - index) }));

    await this.db.batch([
      insertMany(this.db, expenses, rows),
      insertMany(this.db, expenseTags, links),
    ]);
  }

  async remove(bookId: string, id: string) {
    const removed = await this.db
      .delete(expenses)
      .where(and(eq(expenses.bookId, bookId), eq(expenses.id, id)))
      .returning({ id: expenses.id });

    if (removed.length > 0) {
      await this.db.delete(expenseTags).where(eq(expenseTags.expenseId, id));
    }
  }

  async isPayer(personId: string) {
    return (await this.db.$count(expenses, eq(expenses.paidBy, personId))) > 0;
  }

  /** Picks the expenses that match, or only those listed after the one with the id `after`. */
  private matching(bookId: string, filter: ExpenseFilter, after?: string) {
    const { from, to, paidBy, category, tag } = filter;

    return and(
      eq(expenses.bookId, bookId),
      from ? gte(expenses.date, from) : undefined,
      to ? lte(expenses.date, to) : undefined,
      paidBy ? eq(expenses.paidBy, paidBy) : undefined,
      category ? inArray(expenses.categoryId, this.labelled(categories, bookId, category)) : undefined,
      tag ? inArray(expenses.id, this.withTag(bookId, tag)) : undefined,
      after ? this.isAfter(bookId, after) : undefined,
    );
  }

  private labelled(labels: typeof categories | typeof tags, bookId: string, name: string) {
    return this.db
      .select({ id: labels.id })
      .from(labels)
      .where(and(eq(labels.bookId, bookId), eq(labels.name, name)));
  }

  private withTag(bookId: string, name: string) {
    return this.db
      .select({ id: expenseTags.expenseId })
      .from(expenseTags)
      .where(inArray(expenseTags.tagId, this.labelled(tags, bookId, name)));
  }

  private isAfter(bookId: string, id: string) {
    const last = alias(expenses, "last");
    const position = this.db
      .select({ date: last.date, createdAt: last.createdAt, id: last.id })
      .from(last)
      .where(and(eq(last.bookId, bookId), eq(last.id, id)));

    return sql`(${expenses.date}, ${expenses.createdAt}, ${expenses.id}) < ${position}`;
  }

  private async select(where: SQL | undefined, size = -1): Promise<Expense[]> {
    const ids = this.db
      .select({ id: expenses.id })
      .from(expenses)
      .where(where)
      .orderBy(...newestFirst)
      .limit(size);

    const [rows, tagRows] = await Promise.all([
      this.db
        .select({
          id: expenses.id,
          name: expenses.name,
          amount: expenses.amount,
          category: categories.name,
          paidBy: expenses.paidBy,
          date: expenses.date,
        })
        .from(expenses)
        .innerJoin(categories, eq(categories.id, expenses.categoryId))
        .where(where)
        .orderBy(...newestFirst)
        .limit(size),
      this.db
        .select({ expenseId: expenseTags.expenseId, tag: tags.name })
        .from(expenseTags)
        .innerJoin(tags, eq(tags.id, expenseTags.tagId))
        .where(inArray(expenseTags.expenseId, ids))
        .orderBy(asc(tags.name)),
    ]);

    const tagsOf = Map.groupBy(tagRows, ({ expenseId }) => expenseId);
    return rows.map((row) => ({ ...row, tags: tagsOf.get(row.id)?.map(({ tag }) => tag) ?? [] }));
  }
}
