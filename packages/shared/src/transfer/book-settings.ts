import type { BookDetails } from "../book";
import type { BookSettings } from "./schemas";

export const toSettings = (book: BookDetails): BookSettings => ({
  type: "folio-book-settings",
  version: 1,
  name: book.name,
  currency: book.currency,
  period: book.period,
  people: book.people.map(({ name }) => name),
  categories: book.categories,
  tags: book.tags,
  budgets: book.budgets.map(({ kind, name, amount, alertAt }) => ({ kind, name, amount, alertAt })),
});
