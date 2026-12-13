import type { ShouldRevalidateFunction } from "react-router";

/** "/books/1/reports" is the page "/books/1". Everything else is named by its first part. */
export const pageOf = (path: string) => path.match(/^\/(books\/[^/]+|[^/]*)/)?.[0];

/** "/books/1/expenses/new" is in the tab "expenses". */
export const tabOf = (path: string) => (pageOf(path)?.startsWith("/books/") ? path.split("/")[3] : "");

/** Keeps the data of a page while a modal opens or closes over it, so that is instant. */
export const keepUnderModal: ShouldRevalidateFunction = ({
  currentUrl,
  nextUrl,
  formMethod,
  defaultShouldRevalidate,
}) => {
  const onlyModalChanges =
    !formMethod &&
    currentUrl.pathname !== nextUrl.pathname &&
    currentUrl.search === nextUrl.search &&
    pageOf(currentUrl.pathname) === pageOf(nextUrl.pathname) &&
    tabOf(currentUrl.pathname) === tabOf(nextUrl.pathname);

  return onlyModalChanges ? false : defaultShouldRevalidate;
};
