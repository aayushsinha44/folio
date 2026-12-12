import type { Book, NewBook } from "@expense/shared";
import type { BookRepository } from "./ports/book-repository";

export class CreateBook {
  constructor(private books: BookRepository) {}

  async execute(userId: string, input: NewBook): Promise<Book> {
    const book = { id: crypto.randomUUID(), ...input };
    await this.books.add(book, userId);
    return book;
  }
}
