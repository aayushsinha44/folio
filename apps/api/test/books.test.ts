import type { Book } from "@expense/shared";
import { expect, test } from "vitest";
import { CreateBook } from "../src/application/create-book";
import { ListBooks } from "../src/application/list-books";
import type { BookRepository } from "../src/application/ports/book-repository";

class InMemoryBookRepository implements BookRepository {
  private books: Book[] = [];

  async add(book: Book) {
    this.books.push(book);
  }

  async list() {
    return this.books;
  }
}

test("a created book is listed", async () => {
  const books = new InMemoryBookRepository();

  const book = await new CreateBook(books).execute({ name: "Home", currency: "INR" });

  expect(book).toMatchObject({ name: "Home", currency: "INR" });
  expect(await new ListBooks(books).execute()).toEqual([book]);
});
