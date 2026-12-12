import type { Book, NewBook } from "@expense/shared";

export const createBook = (input: NewBook): Book => ({
  ...input,
  id: crypto.randomUUID(),
  createdAt: new Date().toISOString(),
});
