import type { BookDetails, Expense } from "@folio/shared";
import { useRouteLoaderData } from "react-router";
import { load } from "./api";
import { books } from "./book-cache";

/** Fetches a book again. */
export function fetchBook(id: string) {
  const book = load<BookDetails>(`/api/books/${id}`);
  if (!books.has(id)) books.set(id, book);
  book.then(
    (fetched) => books.set(id, Promise.resolve(fetched)),
    () => books.delete(id),
  );
  return book;
}

/**
 * The book for loaders that run beside the book layout's. It is the one fetched last, if any,
 * so that they do not wait for the layout to fetch it again.
 */
export const getBook = (id: string) => books.get(id) ?? fetchBook(id);

export const useBook = () => useRouteLoaderData("book") as BookDetails;

/** The expenses in the period being looked at. Only for routes inside the expenses page. */
export const useExpenses = () =>
  (useRouteLoaderData("expenses") as { expenses: Expense[] }).expenses;
