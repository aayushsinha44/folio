import type { BookDetails, Budget, BudgetKind } from "@folio/shared";
import { CreatableField, SelectField } from "@foundry/ui";
import { Hash, Shapes, Target, UserRound } from "lucide-react";
import { useState } from "react";
import { Form } from "react-router";
import { perPeriod } from "../../lib/budget";
import { AmountField } from "../amount-field";
import { SubmitButton } from "../submit-button";
import { AlertLevelsField } from "./alert-levels-field";

const kindOptions = [
  { value: "overall", label: "The whole book" },
  { value: "category", label: "A category" },
  { value: "person", label: "A person" },
  { value: "tag", label: "A tag" },
];

/** Adds a budget, or changes an existing one. */
export function BudgetForm({ book, budget }: { book: BookDetails; budget?: Budget }) {
  const [kind, setKind] = useState<BudgetKind>(budget?.kind ?? "overall");

  return (
    <Form method="post" className="grid gap-5">
      {budget ? (
        <>
          <input type="hidden" name="kind" value={budget.kind} />
          <input type="hidden" name="name" value={budget.name ?? ""} />
          <input type="hidden" name="personId" value={budget.targetId} />
        </>
      ) : (
        <SelectField
          label="Budget for"
          icon={<Target />}
          hint="Limit everything in this book, or only one category, person or tag."
          name="kind"
          options={kindOptions}
          value={kind}
          onChange={(event) => setKind(event.target.value as BudgetKind)}
        />
      )}
      {!budget && kind === "category" && (
        <CreatableField
          key="category"
          label="Category"
          icon={<Shapes />}
          hint="Expenses in this category count towards the budget."
          name="name"
          options={book.categories}
        />
      )}
      {!budget && kind === "person" && (
        <SelectField
          label="Person"
          icon={<UserRound />}
          hint="Expenses paid by this person count towards the budget."
          name="personId"
          options={book.people.map(({ id, name }) => ({ value: id, label: name }))}
        />
      )}
      {!budget && kind === "tag" && (
        <CreatableField
          key="tag"
          label="Tag"
          icon={<Hash />}
          hint="Expenses with this tag count towards the budget, whatever their category."
          name="name"
          options={book.tags}
        />
      )}
      <AmountField
        label={`Budget (${book.currency})`}
        hint={`The most you want to spend ${perPeriod[book.period]}.`}
        name="amount"
        defaultValue={budget?.amount}
        required
      />
      <AlertLevelsField defaultValue={budget?.alertAt} />
      <SubmitButton>Save budget</SubmitButton>
    </Form>
  );
}
