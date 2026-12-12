import { Alert, Button, Card } from "@expense/ui";
import type { ReactNode } from "react";
import { Form } from "react-router";
import { SiteHeader } from "../site-header";

type Props = { title: string; error?: string; footer: ReactNode; children: ReactNode };

/** The layout shared by sign in and sign up. `children` is the email and password form. */
export function AuthPage({ title, error, footer, children }: Props) {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-sm space-y-6 px-6 py-12">
        <h1 className="text-2xl font-semibold">{title}</h1>
        <Alert>{error}</Alert>
        <Card>
          <div className="space-y-4">
            <Form method="post" action="/sign-in/google" reloadDocument className="grid">
              <Button variant="secondary">Continue with Google</Button>
            </Form>
            <p className="text-center text-sm text-stone-600">or use your email</p>
            {children}
          </div>
        </Card>
        <p className="text-center text-sm text-stone-600">{footer}</p>
      </main>
    </>
  );
}
