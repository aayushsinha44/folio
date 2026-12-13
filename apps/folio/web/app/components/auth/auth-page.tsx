import { Alert, Card } from "@foundry/ui";
import type { ReactNode } from "react";
import { Logo } from "../logo";
import { ThemeToggle } from "../theme-toggle";
import { GoogleButton } from "./google-button";

type Props = {
  title: ReactNode;
  subtitle: string;
  error?: string;
  footer: ReactNode;
  children: ReactNode;
};

/** The layout shared by sign in and sign up. `children` is the email and password form. */
export function AuthPage({ title, subtitle, error, footer, children }: Props) {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center gap-8 px-4 py-12">
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>
      <Logo />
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
        <p className="text-center text-sm text-muted">{footer}</p>
      </div>
    </main>
  );
}
