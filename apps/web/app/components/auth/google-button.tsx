import { Button, Spinner } from "@expense/ui";
import { useState } from "react";
import { Form } from "react-router";
import { GoogleLogo } from "./google-logo";

/** Leaves the app for Google's sign-in page. */
export function GoogleButton() {
  const [leaving, setLeaving] = useState(false);

  return (
    <Form
      method="post"
      action="/sign-in/google"
      reloadDocument
      className="grid"
      onSubmit={() => setLeaving(true)}
    >
      <Button variant="secondary">
        {leaving ? <Spinner /> : <GoogleLogo />}
        Continue with Google
      </Button>
    </Form>
  );
}
