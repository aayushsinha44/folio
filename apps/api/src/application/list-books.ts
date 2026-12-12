import type { BookRepository } from "./ports/book-repository";

export class ListBooks {
  constructor(private books: BookRepository) {}

  execute() {
    return this.books.list();
  }
}
