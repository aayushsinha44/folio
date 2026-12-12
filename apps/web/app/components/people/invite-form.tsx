import { Button, TextField } from "@expense/ui";
import { Form } from "react-router";

export function InviteForm() {
  return (
    <Form method="post" className="grid gap-4">
      <TextField label="Invite someone" name="name" placeholder="Their name" maxLength={80} required />
      <p className="text-sm text-stone-600">
        You can add expenses for them right away. Send them the link so they can join.
      </p>
      <Button>Create invite</Button>
    </Form>
  );
}
