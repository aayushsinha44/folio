import { useNavigation } from "react-router";

/** A moving line at the top of the window while a page loads or a form is saved. */
export function ProgressBar() {
  if (useNavigation().state === "idle") return null;

  return (
    <div role="status" aria-label="Loading" className="fixed inset-x-0 top-0 z-30 h-0.5 overflow-hidden">
      <div className="h-full w-1/4 animate-progress bg-brand" />
    </div>
  );
}
