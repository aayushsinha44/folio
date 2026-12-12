import type { ReactNode } from "react";

/** Shows an error message, or nothing when there is none. */
export function Alert({ children }: { children?: ReactNode }) {
  if (!children) return null;

  return (
    <p role="alert" className="rounded-lg bg-danger-soft px-4 py-3 text-sm text-danger-ink">
      {children}
    </p>
  );
}
