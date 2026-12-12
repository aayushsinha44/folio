import type { Book, BookChanges, Role, User } from "@folio/shared";

/** A book as one of its members sees it. */
export type MemberBook = Book & { role: Role; personId: string; budgetAlerts: boolean };

export interface BookRepository {
  /** Saves a book and makes the user its first person, as admin. */
  add(book: Book, user: User): Promise<void>;
  listFor(userId: string): Promise<Book[]>;
  /** Undefined if the book does not exist or the user is not in it. */
  findFor(userId: string, bookId: string): Promise<MemberBook | undefined>;
  update(bookId: string, changes: BookChanges): Promise<void>;
  /** Deletes the book and everything in it. */
  remove(bookId: string): Promise<void>;
}
