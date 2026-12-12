import type { Book } from "@expense/shared";
import { desc } from "drizzle-orm";
import type { DrizzleD1Database } from "drizzle-orm/d1";
import type { BookRepository } from "../../application/ports/book-repository";
import { books } from "./schema";

export class DrizzleBookRepository implements BookRepository {
  constructor(private db: DrizzleD1Database) {}

  async add(book: Book) {
    await this.db.insert(books).values(book);
  }

  list() {
    return this.db.select().from(books).orderBy(desc(books.createdAt));
  }
}
