import type { Book } from "@expense/shared";
import { SelectField, TextField } from "@expense/ui";
import { BookOpen, CalendarRange, Coins } from "lucide-react";
import { Form } from "react-router";
import { currencyOptions, periodOptions } from "../../lib/options";
import { AmountField } from "../amount-field";
import { SubmitButton } from "../submit-button";

type Props = { defaults: Partial<Book>; submitLabel: string };

/** Creates a book, or edits the one in `defaults`. The currency is fixed once a book exists. */
export function BookForm({ defaults, submitLabel }: Props) {
  const exists = defaults.id !== undefined;

  return (
    <Form method="post" className="grid gap-5">
      <TextField
        label="Name"
        icon={<BookOpen />}
        hint="What this book is for, such as Home, Office or Goa trip."
        name="name"
        placeholder="Home"
        maxLength={80}
        defaultValue={defaults.name}
        data-autofocus
        required
      />
      <SelectField
        label="Show expenses by"
        icon={<CalendarRange />}
        hint={
          exists
            ? "Budgets keep their amounts but apply to the new period, so check them after changing this."
            : "Choose Monthly for a budget that starts fresh each month, or All time for a one-off like a trip. You can change this later."
        }
        name="period"
        options={periodOptions}
        defaultValue={defaults.period}
      />
      <SelectField
        label="Currency"
        icon={<Coins />}
        hint={
          exists
            ? "The currency is fixed, because amounts already added would not be converted."
            : "Every amount in this book uses this currency. You cannot change it later."
        }
        name="currency"
        options={currencyOptions}
        defaultValue={defaults.currency}
        disabled={exists}
      />
      {!exists && (
        <AmountField
          label="Budget (optional)"
          hint="The most you want to spend in each period you chose above. You can add more later, in the Budgets tab."
          name="budget"
          placeholder="50000"
        />
      )}
      <SubmitButton>{submitLabel}</SubmitButton>
    </Form>
  );
}
