import { CheckField } from "@foundry/ui";
import { BellRing } from "lucide-react";
import { Form, Link } from "react-router";
import { useBook } from "../../lib/book";
import { useUser } from "../../lib/user-context";
import { FormPage } from "../form-page";
import { SubmitButton } from "../submit-button";

/** What the signed-in person gets by email from this book. */
export function EmailChoices() {
  const { email, emailVerified } = useUser();

  return (
    <FormPage title="Your emails" description={`Only for you, sent to ${email}.`}>
      {!emailVerified && (
        <p className="rounded-lg bg-subtle p-4 text-sm">
          We can send these once you{" "}
          <Link to="/profile" className="font-medium text-brand-ink hover:underline">
            confirm your email
          </Link>
          .
        </p>
      )}
      <Form method="patch" className="grid gap-5">
        <CheckField
          label="Budget alerts"
          icon={<BellRing />}
          hint="An email at 9 in the morning, India time, when a budget has reached one of its alerts."
          name="budgetAlerts"
          defaultChecked={useBook().budgetAlerts}
        />
        <SubmitButton>Save your emails</SubmitButton>
      </Form>
    </FormPage>
  );
}
