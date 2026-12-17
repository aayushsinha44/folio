import { useState } from "react";
import { Form } from "react-router";
import { Button } from "./button";
import { GoogleLogo } from "./google-logo";
import { Spinner } from "./spinner";

/** Leaves the app for Google's sign-in page, through the route at `action`. */
export function GoogleButton({ action = "/sign-in/google" }: { action?: string }) {
  const [leaving, setLeaving] = useState(false);

  return (
    <Form method="post" action={action} className="grid" onSubmit={() => setLeaving(true)}>
      <Button variant="secondary">
        {leaving ? <Spinner /> : <GoogleLogo />}
        Continue with Google
      </Button>
    </Form>
  );
}
