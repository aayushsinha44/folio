import { TextField } from "@foundry/ui";
import { Lock, Mail, UserRound } from "lucide-react";
import { Form } from "react-router";
import { SubmitButton } from "../submit-button";

/** Email and password. With `isNew`, also asks for a name. */
export function AuthForm({ submitLabel, isNew = false }: { submitLabel: string; isNew?: boolean }) {
  return (
    <Form method="post" className="grid gap-4">
      {isNew && (
        <TextField
          label="Name"
          icon={<UserRound />}
          hint="People you share a book with will see this."
          name="name"
          autoComplete="name"
          maxLength={80}
          required
        />
      )}
      <TextField label="Email" icon={<Mail />} name="email" type="email" autoComplete="email" required />
      <TextField
        label="Password"
        icon={<Lock />}
        hint={isNew && "Use at least 8 characters."}
        name="password"
        type="password"
        autoComplete={isNew ? "new-password" : "current-password"}
        minLength={isNew ? 8 : undefined}
        required
      />
      <SubmitButton>{submitLabel}</SubmitButton>
    </Form>
  );
}
