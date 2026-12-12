import { TextField } from "@expense/ui";
import { KeyRound, Lock } from "lucide-react";
import { Form } from "react-router";
import { SubmitButton } from "../submit-button";

export function PasswordForm() {
  return (
    <Form method="put" className="grid gap-5">
      <TextField
        label="Current password"
        icon={<Lock />}
        name="currentPassword"
        type="password"
        autoComplete="current-password"
        required
      />
      <TextField
        label="New password"
        icon={<KeyRound />}
        hint="Use at least 8 characters."
        name="newPassword"
        type="password"
        autoComplete="new-password"
        minLength={8}
        required
      />
      <SubmitButton>Change password</SubmitButton>
    </Form>
  );
}
