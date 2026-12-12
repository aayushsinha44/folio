import { type BookDetails, type Expense, MAX_EXPENSE_NAME } from "@expense/shared";
import { CreatableField, SelectField, TextField } from "@expense/ui";
import { CalendarDays, Hash, ReceiptText, Shapes, UserRound } from "lucide-react";
import { Form } from "react-router";
import { AmountField } from "../amount-field";
import { SubmitButton } from "../submit-button";

type Props = { book: BookDetails; defaults: Partial<Expense>; submitLabel: string };

export function ExpenseForm({ book, defaults, submitLabel }: Props) {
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
        maxLength={MAX_EXPENSE_NAME}
        data-autofocus
        required
      />
      <div className="grid gap-5 sm:grid-cols-2">
        <AmountField
          label={`Amount (${book.currency})`}
          hint="The full amount paid."
          name="amount"
          placeholder="250"
          defaultValue={defaults.amount}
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
      <SubmitButton>{submitLabel}</SubmitButton>
    </Form>
  );
}
