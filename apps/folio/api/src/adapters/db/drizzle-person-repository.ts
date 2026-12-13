import type { EmailChoices, Person, User } from "@folio/shared";
import { and, asc, eq, isNull, sql } from "drizzle-orm";
import type { PersonRepository } from "../../application/ports/person-repository";
import type { Db } from "./db";
import { insertMany } from "./insert-many";
import { bookPeople, books, users } from "./schema";

/** Only people who have not joined can be invited or removed. */
const notJoined = (bookId: string, personId: string) =>
  and(eq(bookPeople.bookId, bookId), eq(bookPeople.id, personId), isNull(bookPeople.userId));

const accessOf = (userId: string | null, inviteToken: string | null): Person["access"] => {
  if (userId) return "joined";
  return inviteToken ? "invited" : "tracked";
};

export class DrizzlePersonRepository implements PersonRepository {
  constructor(private db: Db) {}

  async list(bookId: string) {
    const rows = await this.db
      .select({
        id: bookPeople.id,
        // Someone who joined is shown with the name from their own profile.
        name: sql<string>`coalesce(${users.name}, ${bookPeople.name})`,
        userId: bookPeople.userId,
        inviteToken: bookPeople.inviteToken,
      })
      .from(bookPeople)
      .leftJoin(users, eq(users.id, bookPeople.userId))
      .where(eq(bookPeople.bookId, bookId))
      .orderBy(asc(bookPeople.createdAt), asc(bookPeople.id));

    return rows.map(({ id, name, userId, inviteToken }) => ({
      id,
      name,
      inviteToken,
      access: accessOf(userId, inviteToken),
    }));
  }

  async add(bookId: string, names: string[]) {
    const people = names.map((name) => ({
      id: crypto.randomUUID(),
      bookId,
      name,
      role: "member" as const,
    }));
    await insertMany(this.db, bookPeople, people);
  }

  async setInvite(bookId: string, personId: string, inviteToken: string | null) {
    await this.db.update(bookPeople).set({ inviteToken }).where(notJoined(bookId, personId));
  }

  findInvite(token: string) {
    return this.db
      .select({
        personId: bookPeople.id,
        bookId: books.id,
        bookName: books.name,
        name: bookPeople.name,
      })
      .from(bookPeople)
      .innerJoin(books, eq(books.id, bookPeople.bookId))
      .where(eq(bookPeople.inviteToken, token))
      .get();
  }

  async join(personId: string, user: User) {
    await this.db
      .update(bookPeople)
      .set({ userId: user.id, name: user.name, inviteToken: null })
      .where(and(eq(bookPeople.id, personId), isNull(bookPeople.userId)));
  }

  async setEmailChoices(personId: string, choices: EmailChoices) {
    await this.db.update(bookPeople).set(choices).where(eq(bookPeople.id, personId));
  }

  async remove(bookId: string, personId: string) {
    await this.db.delete(bookPeople).where(notJoined(bookId, personId));
  }
}
