import type { Book, BookChanges, User } from "@folio/shared";
import { and, asc, eq, inArray } from "drizzle-orm";
import type { BookRepository } from "../../application/ports/book-repository";
import type { Db } from "./db";
import { bookPeople, books, budgets, categories, expenses, expenseTags, sentAlerts, tags } from "./schema";

const bookColumns = {
  id: books.id,
  name: books.name,
  currency: books.currency,
  period: books.period,
};

export class DrizzleBookRepository implements BookRepository {
  constructor(private db: Db) {}

  async add(book: Book, user: User) {
    await this.db.batch([
      this.db.insert(books).values(book),
      this.db.insert(bookPeople).values({
        id: crypto.randomUUID(),
        bookId: book.id,
        name: user.name,
        userId: user.id,
        role: "admin",
      }),
    ]);
  }

  listFor(userId: string) {
    return this.db
      .select(bookColumns)
      .from(books)
      .innerJoin(bookPeople, eq(bookPeople.bookId, books.id))
      .where(eq(bookPeople.userId, userId))
      .orderBy(asc(books.createdAt));
  }

  findFor(userId: string, bookId: string) {
    return this.db
      .select({ ...bookColumns, role: bookPeople.role, personId: bookPeople.id, budgetAlerts: bookPeople.budgetAlerts })
      .from(books)
      .innerJoin(bookPeople, eq(bookPeople.bookId, books.id))
      .where(and(eq(books.id, bookId), eq(bookPeople.userId, userId)))
      .get();
  }

  async update(bookId: string, changes: BookChanges) {
    await this.db.update(books).set(changes).where(eq(books.id, bookId));
  }

  async remove(bookId: string) {
    const ofBook = this.db
      .select({ id: expenses.id })
      .from(expenses)
      .where(eq(expenses.bookId, bookId));

    const budgetsOfBook = this.db
      .select({ id: budgets.targetId })
      .from(budgets)
      .where(eq(budgets.bookId, bookId));

    await this.db.batch([
      this.db.delete(expenseTags).where(inArray(expenseTags.expenseId, ofBook)),
      this.db.delete(expenses).where(eq(expenses.bookId, bookId)),
      this.db.delete(sentAlerts).where(inArray(sentAlerts.targetId, budgetsOfBook)),
      this.db.delete(budgets).where(eq(budgets.bookId, bookId)),
      this.db.delete(categories).where(eq(categories.bookId, bookId)),
      this.db.delete(tags).where(eq(tags.bookId, bookId)),
      this.db.delete(bookPeople).where(eq(bookPeople.bookId, bookId)),
      this.db.delete(books).where(eq(books.id, bookId)),
    ]);
  }
}
