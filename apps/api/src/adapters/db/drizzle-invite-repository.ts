import { and, eq, getTableColumns } from "drizzle-orm";
import type { InviteRepository } from "../../application/ports/invite-repository";
import type { Invite } from "../../domain/invite";
import type { Db } from "./db";
import { bookInvites, bookMembers, books, expenses } from "./schema";

const isInvite = (bookId: string, id: string) =>
  and(eq(bookInvites.bookId, bookId), eq(bookInvites.id, id));

export class DrizzleInviteRepository implements InviteRepository {
  constructor(private db: Db) {}

  async add(invite: Invite) {
    await this.db.insert(bookInvites).values(invite);
  }

  findByToken(token: string) {
    return this.db
      .select({ ...getTableColumns(bookInvites), bookName: books.name })
      .from(bookInvites)
      .innerJoin(books, eq(books.id, bookInvites.bookId))
      .where(eq(bookInvites.token, token))
      .get();
  }

  async changeLink(bookId: string, id: string, link: Pick<Invite, "token" | "expiresAt">) {
    await this.db.update(bookInvites).set(link).where(isInvite(bookId, id));
  }

  async remove(bookId: string, id: string) {
    await this.db.delete(bookInvites).where(isInvite(bookId, id));
  }

  async accept({ id, bookId }: Invite, userId: string) {
    await this.db.batch([
      this.db.insert(bookMembers).values({ bookId, userId, role: "member" }),
      this.db.update(expenses).set({ paidBy: userId }).where(eq(expenses.paidBy, id)),
      this.db.delete(bookInvites).where(isInvite(bookId, id)),
    ]);
  }
}
