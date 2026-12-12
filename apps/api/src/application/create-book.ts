import type { NewBook } from "@expense/shared";
import { createBook } from "../domain/book";
import type { BookRepository } from "./ports/book-repository";

export class CreateBook {
  constructor(private books: BookRepository) {}

  async execute(input: NewBook) {
    const book = createBook(input);
    await this.books.add(book);
    return book;
  }
}
