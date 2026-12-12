import type { Book, NewBook, User } from "@expense/shared";
import type { BookRepository } from "./ports/book-repository";

export class CreateBook {
  constructor(private books: BookRepository) {}

  async execute(user: User, input: NewBook): Promise<Book> {
    const book = { id: crypto.randomUUID(), ...input };
    await this.books.add(book, user);
    return book;
  }
}
