import { X } from "lucide-react";
import type { ReactNode } from "react";
import { buttonClass } from "./button";

type Props = { icon: ReactNode; title: string; children: ReactNode; onClose: () => void };

/** A message in the corner that does not stop the user from carrying on. */
export function Toast({ icon, title, children, onClose }: Props) {
  return (
    <div
      role="status"
      className="fixed inset-x-4 bottom-4 z-10 flex items-start gap-3 rounded-xl border border-line bg-surface p-4 shadow-lg sm:left-auto sm:w-96"
    >
      <span className="rounded-full bg-danger-soft p-2 text-danger-ink [&>svg]:size-5">{icon}</span>
      <div className="min-w-0 flex-1 space-y-1">
        <p className="font-medium">{title}</p>
        <div className="text-sm text-muted">{children}</div>
      </div>
      <button
        type="button"
        aria-label="Dismiss"
        onClick={onClose}
        className={buttonClass({ variant: "quiet", size: "icon" })}
      >
        <X className="size-4" />
      </button>
    </div>
  );
}
