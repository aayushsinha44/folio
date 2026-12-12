import type { ReactNode } from "react";

/** `flush` removes the padding, for tables and lists that reach the edges. */
export function Card({ flush = false, children }: { flush?: boolean; children: ReactNode }) {
  return (
    <section className={`rounded-xl border border-line bg-surface shadow-xs ${flush ? "" : "p-5 sm:p-6"}`}>
      {children}
    </section>
  );
}
