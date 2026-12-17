import type { ReactNode } from "react";
import { Alert } from "./alert";
import { Card } from "./card";
import { GoogleButton } from "./google-button";
import { Logo } from "./logo";
import { ThemeToggle } from "./theme-toggle";

type Props = {
  name: string;
  title: ReactNode;
  subtitle: string;
  error?: string;
  footer?: ReactNode;
  /** The email and password form. */
  children: ReactNode;
};

/** A page for signing in or up: the app's name, then a card with Google and the email form. */
export function AuthPage({ name, title, subtitle, error, footer, children }: Props) {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center gap-8 px-4 py-12">
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>
      <Logo name={name} />
      <div className="w-full space-y-4">
        <Card>
          <div className="space-y-6">
            <div className="space-y-1 text-center">
              <h1 className="text-xl font-semibold tracking-tight">{title}</h1>
              <p className="text-sm text-muted">{subtitle}</p>
            </div>
            <Alert>{error}</Alert>
            <GoogleButton />
            <div className="flex items-center gap-3 text-xs text-muted">
              <span className="h-px flex-1 bg-line" />
              or use your email
              <span className="h-px flex-1 bg-line" />
            </div>
            {children}
          </div>
        </Card>
        {footer && <p className="text-center text-sm text-muted">{footer}</p>}
      </div>
    </main>
  );
}
