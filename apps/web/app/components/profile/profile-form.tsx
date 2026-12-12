import type { Profile } from "@expense/shared";
import { SelectField, TextField } from "@expense/ui";
import { Coins, UserRound } from "lucide-react";
import { Form } from "react-router";
import { currencyOptions } from "../../lib/options";
import { SubmitButton } from "../submit-button";

export function ProfileForm({ name, currency }: Profile) {
  return (
    <Form method="post" className="grid gap-5">
      <TextField
        label="Name"
        icon={<UserRound />}
        hint="People you share a book with see this."
        name="name"
        autoComplete="name"
        defaultValue={name}
        maxLength={80}
        required
      />
      <SelectField
        label="Default currency"
        icon={<Coins />}
        hint="Selected for you when you create a book. Books you already have do not change."
        name="currency"
        options={currencyOptions}
        defaultValue={currency}
      />
      <SubmitButton>Save changes</SubmitButton>
    </Form>
  );
}
