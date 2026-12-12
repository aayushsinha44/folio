import { and, eq, inArray, isNotNull } from "drizzle-orm";
import type { AlertRepository, SentAlert } from "../../application/ports/alert-repository";
import type { BudgetRepository } from "../../application/ports/budget-repository";
import type { Db } from "./db";
import { insertMany } from "./insert-many";
import { bookPeople, books, budgets, sentAlerts, users } from "./schema";

export class DrizzleAlertRepository implements AlertRepository {
  constructor(
    private db: Db,
    private budgets: BudgetRepository,
  ) {}

  async books() {
    const withBudgets = this.db.select({ id: budgets.bookId }).from(budgets);

    const [bookRows, people, allBudgets] = await Promise.all([
      this.db
        .select({ id: books.id, name: books.name, currency: books.currency, period: books.period })
        .from(books)
        .where(inArray(books.id, withBudgets)),
      this.db
        .select({ bookId: bookPeople.bookId, name: users.name, email: users.email })
        .from(bookPeople)
        .innerJoin(users, eq(users.id, bookPeople.userId))
        .where(
          and(
            isNotNull(bookPeople.userId),
            eq(bookPeople.budgetAlerts, true),
            eq(users.emailVerified, true),
          ),
        ),
      this.budgets.listAll(),
    ]);

    return bookRows
      .map((book) => ({
        ...book,
        budgets: allBudgets.filter((budget) => budget.bookId === book.id && budget.alertAt.length > 0),
        recipients: people.filter((person) => person.bookId === book.id),
      }))
      .filter((book) => book.budgets.length > 0 && book.recipients.length > 0);
  }

  sent() {
    return this.db
      .select({
        targetId: sentAlerts.targetId,
        periodStart: sentAlerts.periodStart,
        amount: sentAlerts.amount,
        level: sentAlerts.level,
      })
      .from(sentAlerts)
      .innerJoin(
        budgets,
        and(eq(budgets.targetId, sentAlerts.targetId), eq(budgets.amount, sentAlerts.amount)),
      );
  }

  async markSent(alerts: SentAlert[]) {
    await insertMany(this.db, sentAlerts, alerts);
  }
}
