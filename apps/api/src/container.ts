import { drizzle } from "drizzle-orm/d1";
import { DrizzleBookRepository } from "./adapters/db/drizzle-book-repository";
import { CreateBook } from "./application/create-book";
import { ListBooks } from "./application/list-books";

export function createContainer(env: Env) {
  const books = new DrizzleBookRepository(drizzle(env.DB));

  return {
    createBook: new CreateBook(books),
    listBooks: new ListBooks(books),
  };
}

export type Container = ReturnType<typeof createContainer>;
