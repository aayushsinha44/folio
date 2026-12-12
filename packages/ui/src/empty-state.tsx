import type { ReactNode } from "react";
import { Card } from "./card";

/** What to show instead of an empty list, with the next thing to do. */
export function EmptyState({
  icon,
  title,
  text,
  action,
}: {
  icon: ReactNode;
  title: string;
  text: string;
  action?: ReactNode;
}) {
  return (
    <Card>
      <div className="flex flex-col items-center gap-4 py-8 text-center">
        <div className="rounded-full bg-brand-soft p-3 text-brand-ink">{icon}</div>
        <div className="max-w-sm space-y-1">
          <h2 className="font-semibold">{title}</h2>
          <p className="text-sm text-muted">{text}</p>
        </div>
        {action}
      </div>
    </Card>
  );
}
