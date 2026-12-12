import type { ReactNode } from "react";

/** Shows an error message, or nothing when there is none. */
export function Alert({ children }: { children?: ReactNode }) {
  if (!children) return null;

  return (
    <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">
      {children}
    </p>
  );
}
