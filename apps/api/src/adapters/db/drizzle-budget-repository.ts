import { and, asc, eq, sql } from "drizzle-orm";
import type { BudgetRecord, BudgetRepository } from "../../application/ports/budget-repository";
import type { Db } from "./db";
import { insertMany } from "./insert-many";
import { bookPeople, budgets, categories, tags, users } from "./schema";

export class DrizzleBudgetRepository implements BudgetRepository {
  constructor(private db: Db) {}

  list(bookId: string) {
    const name = sql<string | null>`coalesce(${categories.name}, ${tags.name}, ${users.name}, ${bookPeople.name})`;

    return this.db
      .select({ targetId: budgets.targetId, kind: budgets.kind, name, amount: budgets.amount })
      .from(budgets)
      .leftJoin(categories, eq(categories.id, budgets.targetId))
      .leftJoin(tags, eq(tags.id, budgets.targetId))
      .leftJoin(bookPeople, eq(bookPeople.id, budgets.targetId))
      .leftJoin(users, eq(users.id, bookPeople.userId))
      .where(eq(budgets.bookId, bookId))
      .orderBy(sql`${budgets.kind} = 'overall' desc`, asc(budgets.kind), asc(name));
  }

  async save(records: BudgetRecord[]) {
    await insertMany(this.db, budgets, records).onConflictDoUpdate({
      target: budgets.targetId,
      set: { amount: sql`excluded.amount` },
    });
  }

  async remove(bookId: string, targetId: string) {
    await this.db
      .delete(budgets)
      .where(and(eq(budgets.bookId, bookId), eq(budgets.targetId, targetId)));
  }
}
