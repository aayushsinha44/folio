import type { Expense } from "@expense/shared";
import { Button } from "@expense/ui";
import { Form, redirect } from "react-router";
import { ExpenseForm } from "../../../components/expenses/expense-form";
import { FormPage } from "../../../components/form-page";
import { load, send } from "../../../lib/api.server";
import { useBook } from "../../../lib/book";
import { readExpense } from "../../../lib/expense-form.server";
import type { Route } from "./+types/edit-expense";

const pathOf = ({ bookId, expenseId }: Route.LoaderArgs["params"]) =>
  `/api/books/${bookId}/expenses/${expenseId}`;

export const loader = ({ request, params }: Route.LoaderArgs) => load<Expense>(request, pathOf(params));

export async function action({ request, params }: Route.ActionArgs) {
  if (request.method === "DELETE") {
    const failure = await send(request, pathOf(params), { method: "DELETE" });
    return failure ?? redirect(`/books/${params.bookId}`);
  }

  const { data: body, error } = await readExpense(request);
  if (!body) return { error };

  const failure = await send(request, pathOf(params), { method: "PUT", body });
  return failure ?? redirect(`/books/${params.bookId}?date=${body.date}`);
}

export default function EditExpense({ loaderData: expense, actionData }: Route.ComponentProps) {
  return (
    <FormPage title="Edit expense" error={actionData?.error}>
      <ExpenseForm book={useBook()} defaults={expense} submitLabel="Save changes" />
      <Form
        method="delete"
        className="mt-4 grid"
        onSubmit={(event) => {
          if (!confirm(`Delete “${expense.name}”?`)) event.preventDefault();
        }}
      >
        <Button variant="secondary">Delete expense</Button>
      </Form>
    </FormPage>
  );
}
