import type { DateRange, Expense } from "@folio/shared";
import { and, asc, desc, eq, gte, inArray, lte, type SQL } from "drizzle-orm";
import type { ExpenseRecord, ExpenseRepository } from "../../application/ports/expense-repository";
import type { Db } from "./db";
import { insertMany } from "./insert-many";
import { budgets, categories, expenses, expenseTags, tags } from "./schema";

export class DrizzleExpenseRepository implements ExpenseRepository {
  constructor(private db: Db) {}

  list(bookId: string, { from, to }: DateRange) {
    return this.select(
      and(
        eq(expenses.bookId, bookId),
        from ? gte(expenses.date, from) : undefined,
        to ? lte(expenses.date, to) : undefined,
      ),
    );
  }

  listBudgeted() {
    const withBudgets = this.db.select({ id: budgets.bookId }).from(budgets);
    return this.select(inArray(expenses.bookId, withBudgets));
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

  private async select(where: SQL | undefined): Promise<(Expense & { bookId: string })[]> {
    const [rows, tagRows] = await Promise.all([
      this.db
        .select({
          id: expenses.id,
          bookId: expenses.bookId,
          name: expenses.name,
          amount: expenses.amount,
          category: categories.name,
          paidBy: expenses.paidBy,
          date: expenses.date,
        })
        .from(expenses)
        .innerJoin(categories, eq(categories.id, expenses.categoryId))
        .where(where)
        .orderBy(desc(expenses.date), desc(expenses.createdAt)),
      this.db
        .select({ expenseId: expenseTags.expenseId, tag: tags.name })
        .from(expenseTags)
        .innerJoin(expenses, eq(expenses.id, expenseTags.expenseId))
        .innerJoin(tags, eq(tags.id, expenseTags.tagId))
        .where(where)
        .orderBy(asc(tags.name)),
    ]);

    const tagsOf = Map.groupBy(tagRows, ({ expenseId }) => expenseId);
    return rows.map((row) => ({ ...row, tags: tagsOf.get(row.id)?.map(({ tag }) => tag) ?? [] }));
  }
}
