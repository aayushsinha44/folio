import { Button, TextField } from "@expense/ui";
import { Form, useNavigation } from "react-router";

/** Email and password. With `isNew`, also asks for a name. */
export function AuthForm({ submitLabel, isNew = false }: { submitLabel: string; isNew?: boolean }) {
  const busy = useNavigation().state !== "idle";

  return (
    <Form method="post" className="grid gap-4">
      {isNew && <TextField label="Name" name="name" autoComplete="name" maxLength={80} required />}
      <TextField label="Email" name="email" type="email" autoComplete="email" required />
      <TextField
        label={isNew ? "Password (at least 8 characters)" : "Password"}
        name="password"
        type="password"
        autoComplete={isNew ? "new-password" : "current-password"}
        minLength={isNew ? 8 : undefined}
        required
      />
      <Button disabled={busy}>{submitLabel}</Button>
    </Form>
  );
}
