import type { BookDetails, Expense } from "@expense/shared";
import { Button, CreatableField, SelectField, TextField } from "@expense/ui";
import { Form, useNavigation } from "react-router";

type Props = { book: BookDetails; defaults: Partial<Expense>; submitLabel: string };

export function ExpenseForm({ book, defaults, submitLabel }: Props) {
  const busy = useNavigation().state !== "idle";
  const people = book.people.map(({ id, name, invite }) => ({
    value: id,
    label: invite ? `${name} (invited)` : name,
  }));

  return (
    <Form method="post" className="grid gap-4">
      <TextField label="What was it for?" name="name" defaultValue={defaults.name} maxLength={80} required />
      <TextField
        label={`Amount (${book.currency})`}
        name="amount"
        inputMode="decimal"
        autoComplete="off"
        defaultValue={defaults.amount && defaults.amount / 100}
        required
      />
      <CreatableField
        label="Category"
        name="category"
        options={book.categories}
        defaultValue={defaults.category ? [defaults.category] : []}
      />
      <CreatableField
        label="Tags (optional)"
        name="tags"
        options={book.tags}
        defaultValue={defaults.tags}
        multiple
      />
      <SelectField label="Paid by" name="paidBy" options={people} defaultValue={defaults.paidBy} />
      <TextField label="Date" name="date" type="date" defaultValue={defaults.date} required />
      <Button disabled={busy}>{submitLabel}</Button>
    </Form>
  );
}
