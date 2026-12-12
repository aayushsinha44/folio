import type { BookDetails } from "@expense/shared";
import { createContext, useRouteLoaderData } from "react-router";

/** The open book. Set for every route inside the book layout. */
export const bookContext = createContext<BookDetails>();

export const useBook = () => useRouteLoaderData("book") as BookDetails;
