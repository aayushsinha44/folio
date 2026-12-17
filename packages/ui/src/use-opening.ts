import { useLocation, useNavigation } from "react-router";

const samePath = (path: string) => path;

/**
 * True from the moment someone goes to another page until it is ready, so it can be shown at
 * once, before its data arrives. `pageOf` says which addresses are the same page.
 */
export function useOpening(pageOf: (path: string) => string | undefined = samePath) {
  const current = useLocation().pathname;
  const next = useNavigation().location?.pathname;

  return next !== undefined && pageOf(next) !== pageOf(current);
}
