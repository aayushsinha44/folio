import { and, asc, eq, type SQL, sql } from "drizzle-orm";
import type { BudgetRecord, BudgetRepository } from "../../application/ports/budget-repository";
import type { Db } from "./db";
import { insertMany } from "./insert-many";
import { bookPeople, budgets, categories, sentAlerts, tags, users } from "./schema";

export class DrizzleBudgetRepository implements BudgetRepository {
  constructor(private db: Db) {}

  list(bookId: string) {
    return this.select(eq(budgets.bookId, bookId));
  }

  listAll() {
    return this.select();
  }

  private select(where?: SQL) {
    const name = sql<string | null>`coalesce(${categories.name}, ${tags.name}, ${users.name}, ${bookPeople.name})`;

    return this.db
      .select({ targetId: budgets.targetId, kind: budgets.kind, name, amount: budgets.amount, alertAt: budgets.alertAt, bookId: budgets.bookId })
      .from(budgets)
      .leftJoin(categories, eq(categories.id, budgets.targetId))
      .leftJoin(tags, eq(tags.id, budgets.targetId))
      .leftJoin(bookPeople, eq(bookPeople.id, budgets.targetId))
      .leftJoin(users, eq(users.id, bookPeople.userId))
      .where(where)
      .orderBy(sql`${budgets.kind} = 'overall' desc`, asc(budgets.kind), asc(name));
  }

  async save(records: BudgetRecord[]) {
    await insertMany(this.db, budgets, records).onConflictDoUpdate({
      target: budgets.targetId,
      set: { amount: sql`excluded.amount`, alertAt: sql`excluded.alert_at` },
    });
  }

  async remove(bookId: string, targetId: string) {
    const removed = await this.db
      .delete(budgets)
      .where(and(eq(budgets.bookId, bookId), eq(budgets.targetId, targetId)))
      .returning({ targetId: budgets.targetId });

    if (removed.length > 0) {
      await this.db.delete(sentAlerts).where(eq(sentAlerts.targetId, targetId));
    }
  }
}
