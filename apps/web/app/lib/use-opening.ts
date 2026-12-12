import { useLocation, useNavigation } from "react-router";
import { pageOf, tabOf } from "./pages";

/** True from the moment someone goes to another page (or tab of a book) until it is ready. */
export function useOpening(what: "page" | "tab") {
  const current = useLocation().pathname;
  const next = useNavigation().location?.pathname;
  const nameOf = what === "page" ? pageOf : tabOf;

  return next !== undefined && nameOf(next) !== nameOf(current);
}
