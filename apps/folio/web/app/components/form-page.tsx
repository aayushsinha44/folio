import { Alert, Card } from "@foundry/ui";
import type { ReactNode } from "react";

type Props = { title: string; description: string; error?: string; children: ReactNode };

/** A titled form in a card. */
export function FormPage({ title, description, error, children }: Props) {
  return (
    <div className="mx-auto max-w-lg">
      <Card>
        <div className="space-y-5">
          <div className="space-y-1">
            <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
            <p className="text-sm text-muted">{description}</p>
          </div>
          <Alert>{error}</Alert>
          {children}
        </div>
      </Card>
    </div>
  );
}
