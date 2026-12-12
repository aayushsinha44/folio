import type { Book, Person } from "@expense/shared";
import { and, asc, eq } from "drizzle-orm";
import type { BookRepository } from "../../application/ports/book-repository";
import type { Db } from "./db";
import { bookInvites, bookMembers, books, users } from "./schema";

const bookColumns = {
  id: books.id,
  name: books.name,
  currency: books.currency,
  period: books.period,
};

export class DrizzleBookRepository implements BookRepository {
  constructor(private db: Db) {}

  async add(book: Book, userId: string) {
    await this.db.batch([
      this.db.insert(books).values(book),
      this.db.insert(bookMembers).values({ bookId: book.id, userId, role: "admin" }),
    ]);
  }

  listFor(userId: string) {
    return this.db
      .select(bookColumns)
      .from(books)
      .innerJoin(bookMembers, eq(bookMembers.bookId, books.id))
      .where(eq(bookMembers.userId, userId))
      .orderBy(asc(books.createdAt));
  }

  findFor(userId: string, bookId: string) {
    return this.db
      .select(bookColumns)
      .from(books)
      .innerJoin(bookMembers, eq(bookMembers.bookId, books.id))
      .where(and(eq(books.id, bookId), eq(bookMembers.userId, userId)))
      .get();
  }

  async people(bookId: string): Promise<Person[]> {
    const [members, invites] = await Promise.all([
      this.db
        .select({ id: users.id, name: users.name })
        .from(bookMembers)
        .innerJoin(users, eq(users.id, bookMembers.userId))
        .where(eq(bookMembers.bookId, bookId))
        .orderBy(asc(bookMembers.createdAt)),
      this.db
        .select()
        .from(bookInvites)
        .where(eq(bookInvites.bookId, bookId))
        .orderBy(asc(bookInvites.createdAt)),
    ]);

    const invited = invites.map(({ id, name, token, expiresAt }) => ({
      id,
      name,
      invite: { token, expiresAt: expiresAt.toISOString() },
    }));
    return [...members, ...invited];
  }
}
