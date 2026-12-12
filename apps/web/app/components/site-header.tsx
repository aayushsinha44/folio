import type { ReactNode } from "react";
import { Logo } from "./logo";

type Props = { home?: string; children?: ReactNode };

export function SiteHeader({ home, children }: Props) {
  return (
    <header className="border-b border-line bg-surface">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-4 sm:px-6">
        <Logo to={home} />
        <div className="flex items-center gap-2">{children}</div>
      </div>
    </header>
  );
}
