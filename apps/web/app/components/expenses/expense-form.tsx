import type { BookDetails, Expense } from "@expense/shared";
import { Button, CreatableField, SelectField, TextField } from "@expense/ui";
import { CalendarDays, Coins, Hash, ReceiptText, Shapes, UserRound } from "lucide-react";
import { Form, useNavigation } from "react-router";

type Props = { book: BookDetails; defaults: Partial<Expense>; submitLabel: string };

export function ExpenseForm({ book, defaults, submitLabel }: Props) {
  const busy = useNavigation().state !== "idle";
  const people = book.people.map(({ id, name }) => ({ value: id, label: name }));

  return (
    <Form method="post" className="grid gap-5">
      <TextField
        label="Name"
        icon={<ReceiptText />}
        hint="What the money was spent on, so you recognise it later."
        name="name"
        placeholder="Vegetables"
        defaultValue={defaults.name}
        maxLength={80}
        data-autofocus
        required
      />
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField
          label={`Amount (${book.currency})`}
          icon={<Coins />}
          hint="The full amount paid."
          name="amount"
          inputMode="decimal"
          autoComplete="off"
          placeholder="250"
          defaultValue={defaults.amount && defaults.amount / 100}
          required
        />
        <TextField
          label="Date"
          icon={<CalendarDays />}
          hint="When it was paid. Decides which period it counts in."
          name="date"
          type="date"
          defaultValue={defaults.date}
          required
        />
      </div>
      <CreatableField
        label="Category"
        icon={<Shapes />}
        hint="The main group it belongs to, such as Grocery or Rent. Reports add these up."
        name="category"
        options={book.categories}
        defaultValue={defaults.category ? [defaults.category] : []}
      />
      <CreatableField
        label="Tags (optional)"
        icon={<Hash />}
        hint="Extra labels that cut across categories, such as online or festival. Add as many as you like."
        name="tags"
        options={book.tags}
        defaultValue={defaults.tags}
        multiple
      />
      <SelectField
        label="Paid by"
        icon={<UserRound />}
        hint="Who spent the money. Add more people from the People tab."
        name="paidBy"
        options={people}
        defaultValue={defaults.paidBy}
      />
      <Button disabled={busy}>{submitLabel}</Button>
    </Form>
  );
}
