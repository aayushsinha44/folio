import type { Book, Person } from "@expense/shared";

export interface BookRepository {
  /** Saves a book and makes the user its admin. */
  add(book: Book, userId: string): Promise<void>;
  listFor(userId: string): Promise<Book[]>;
  /** Undefined if the book does not exist or the user is not in it. */
  findFor(userId: string, bookId: string): Promise<Book | undefined>;
  /** Members first, then people who were invited. */
  people(bookId: string): Promise<Person[]>;
}
