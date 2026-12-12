import { Button, TextField } from "@expense/ui";
import { Lock, Mail, UserRound } from "lucide-react";
import { Form, useNavigation } from "react-router";

/** Email and password. With `isNew`, also asks for a name. */
export function AuthForm({ submitLabel, isNew = false }: { submitLabel: string; isNew?: boolean }) {
  const busy = useNavigation().state !== "idle";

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
      <Button disabled={busy}>{submitLabel}</Button>
    </Form>
  );
}
