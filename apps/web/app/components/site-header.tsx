import type { ReactNode } from "react";
import { Link } from "react-router";

export function SiteHeader({ children }: { children?: ReactNode }) {
  return (
    <header className="border-b border-stone-200 bg-white">
      <div className="mx-auto flex max-w-4xl items-center justify-between px-6 py-3">
        <Link to="/" className="py-2 text-lg font-semibold text-brand">
          Expenses
        </Link>
        {children}
      </div>
    </header>
  );
}
