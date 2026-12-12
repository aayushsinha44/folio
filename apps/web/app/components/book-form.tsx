import { currencies } from "@expense/shared";
import { Form, useNavigation } from "react-router";
import { Button } from "./button";
import { SelectField, TextField } from "./field";

export function BookForm() {
  const busy = useNavigation().state !== "idle";

  return (
    <Form method="post" className="space-y-4">
      <TextField label="Book name" name="name" placeholder="Home" maxLength={80} required />
      <SelectField label="Currency" name="currency" options={currencies} />
      <Button disabled={busy}>Create book</Button>
    </Form>
  );
}
