import { Button, TextField } from "@expense/ui";
import { UserPlus } from "lucide-react";
import { Form } from "react-router";

export function PersonForm() {
  return (
    <Form method="post" className="grid gap-5">
      <TextField
        label="Add a person"
        icon={<UserPlus />}
        hint="You can record expenses for them right away. They cannot see this book unless you invite them."
        name="name"
        placeholder="Their name"
        maxLength={80}
        required
      />
      <Button>Add person</Button>
    </Form>
  );
}
