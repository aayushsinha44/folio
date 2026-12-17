import { AuthPage as Page, GoogleButton } from "@foundry/ui";
import type { ComponentProps, ReactNode } from "react";
import { APP_NAME } from "../../lib/app-name";

type Props = Omit<ComponentProps<typeof Page>, "name"> & { footer: ReactNode };

/** The layout shared by sign in and sign up. `children` is the email and password form. */
export function AuthPage({ children, ...props }: Props) {
  return (
    <Page name={APP_NAME} {...props}>
      <GoogleButton />
      <div className="flex items-center gap-3 text-xs text-muted">
        <span className="h-px flex-1 bg-line" />
        or use your email
        <span className="h-px flex-1 bg-line" />
      </div>
      {children}
    </Page>
  );
}
