import type { BookDetails } from "@folio/shared";

/** Books as last fetched, by id. Emptied after every change. */
export const books = new Map<string, Promise<BookDetails>>();
