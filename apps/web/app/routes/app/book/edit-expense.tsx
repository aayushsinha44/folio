import type { Expense } from "@expense/shared";
import { ConfirmButton } from "@expense/ui";
import { Trash2 } from "lucide-react";
import { Form, redirect } from "react-router";
import { ExpenseForm } from "../../../components/expenses/expense-form";
import { ModalPage } from "../../../components/modal-page";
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
    return failure ?? redirect(`/books/${params.bookId}/expenses${new URL(request.url).search}`);
  }

  const { data: body, error } = await readExpense(request);
  if (!body) return { error };

  const failure = await send(request, pathOf(params), { method: "PUT", body });
  return failure ?? redirect(`/books/${params.bookId}/expenses?date=${body.date}`);
}

export default function EditExpense({ loaderData: expense, actionData }: Route.ComponentProps) {
  return (
    <ModalPage
      title="Edit expense"
      description="Change the details, or delete it."
      error={actionData?.error}
    >
      <ExpenseForm book={useBook()} defaults={expense} submitLabel="Save changes" />
      <div className="grid">
        <ConfirmButton
          label="Delete expense"
          icon={<Trash2 className="size-4" />}
          variant="quiet"
          title={`Delete “${expense.name}”?`}
          text="It will be removed from this book and its reports. This cannot be undone."
        >
          {(buttons) => <Form method="delete">{buttons}</Form>}
        </ConfirmButton>
      </div>
    </ModalPage>
  );
}
