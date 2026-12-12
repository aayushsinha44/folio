import type { BookDetails, Expense } from "@expense/shared";
import { createContext, useRouteLoaderData } from "react-router";

/** The open book. Set for every route inside the book layout. */
export const bookContext = createContext<BookDetails>();

export const useBook = () => useRouteLoaderData("book") as BookDetails;

/** The expenses in the period being looked at. Only for routes inside the expenses page. */
export const useExpenses = () =>
  (useRouteLoaderData("expenses") as { expenses: Expense[] }).expenses;
