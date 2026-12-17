import { useEffect } from "react";
import { useBlocker } from "react-router";

const question = "The upload has not finished. Leave anyway, and lose it?";

/**
 * Asks before leaving while `busy`, such as during an upload: by closing or reloading the tab, or
 * by going to another page of the app, which the browser does not ask about.
 */
export function useLeaveWarning(busy: boolean) {
  const blocker = useBlocker(busy);

  useEffect(() => {
    if (blocker.state === "blocked") (confirm(question) ? blocker.proceed : blocker.reset)();
  }, [blocker]);

  useEffect(() => {
    if (!busy) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    addEventListener("beforeunload", warn);
    return () => removeEventListener("beforeunload", warn);
  }, [busy]);
}
