import { currencies, type Currency } from "@expense/shared";
import { Button, SelectField, TextField } from "@expense/ui";
import { Form, useNavigation } from "react-router";
import { periodNames } from "../../lib/period-names";

const periodOptions = Object.entries(periodNames).map(([value, label]) => ({ value, label }));
const currencyOptions = currencies.map((value) => ({ value, label: value }));

export function BookForm({ currency }: { currency: Currency }) {
  const busy = useNavigation().state !== "idle";

  return (
    <Form method="post" className="grid gap-4">
      <TextField label="Name" name="name" placeholder="Home" maxLength={80} required />
      <SelectField label="Split reports by" name="period" options={periodOptions} />
      <SelectField label="Currency" name="currency" options={currencyOptions} defaultValue={currency} />
      <Button disabled={busy}>Create book</Button>
    </Form>
  );
}
