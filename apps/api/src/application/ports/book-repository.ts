import type { Book } from "@expense/shared";

export interface BookRepository {
  add(book: Book): Promise<void>;
  list(): Promise<Book[]>;
}
