import { MailCheck } from "lucide-react";
import { Form } from "react-router";
import { FormPage } from "../form-page";
import { SubmitButton } from "../submit-button";

/** For someone who has not yet opened the link in their welcome email. */
export function ConfirmEmail({ error }: { error?: string }) {
  return (
    <FormPage
      title="Confirm your email"
      description="Open the link we emailed you, so we can send you budget alerts. It works for 7 days."
      error={error}
    >
      <Form method="patch" className="grid">
        <SubmitButton variant="secondary" icon={<MailCheck className="size-4" />}>
          Send a new link
        </SubmitButton>
      </Form>
    </FormPage>
  );
}
