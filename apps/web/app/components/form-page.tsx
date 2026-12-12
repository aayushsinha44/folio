import { Alert, Card } from "@expense/ui";
import type { ReactNode } from "react";

/** A title, an error if there is one, and a form in a card. */
export function FormPage({ title, error, children }: { title: string; error?: string; children: ReactNode }) {
  return (
    <div className="mx-auto max-w-md space-y-6">
      <h1 className="text-2xl font-semibold">{title}</h1>
      <Alert>{error}</Alert>
      <Card>{children}</Card>
    </div>
  );
}
