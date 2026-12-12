import { ConfirmButton } from "@folio/ui";
import { Trash2 } from "lucide-react";
import { Form, Navigate } from "react-router";
import { ExpenseForm } from "../../../components/expenses/expense-form";
import { ModalPage } from "../../../components/modal-page";
import { send } from "../../../lib/api.server";
import { useBook, useExpenses } from "../../../lib/book";
import { readExpense } from "../../../lib/expense-form.server";
import { redirectWithFlash } from "../../../lib/flash.server";
import { filterNames } from "../../../lib/search";
import type { Route } from "./+types/edit-expense";

const pathOf = ({ bookId, expenseId }: Route.ActionArgs["params"]) =>
  `/api/books/${bookId}/expenses/${expenseId}`;

export async function action({ request, params }: Route.ActionArgs) {
  const list = `/books/${params.bookId}/expenses`;
  const { search, searchParams } = new URL(request.url);

  if (request.method === "DELETE") {
    const failure = await send(request, pathOf(params), { method: "DELETE" });
    return failure ?? redirectWithFlash(`${list}${search}`, "👍", "Expense deleted");
  }

  const { data: body, error } = await readExpense(request);
  if (!body) return { error };

  const failure = await send(request, pathOf(params), { method: "PUT", body });
  // With a filter or on a later page, stay there. Otherwise show the period the expense is in now.
  const next = [...filterNames, "after"].some((name) => searchParams.has(name)) ? search : `?date=${body.date}`;
  return failure ?? redirectWithFlash(`${list}${next}`, "✨", `${body.name} updated`);
}

export default function EditExpense({ params, actionData }: Route.ComponentProps) {
  const book = useBook();
  const expense = useExpenses().find(({ id }) => id === params.expenseId);
  if (!expense) return <Navigate to=".." replace />;

  return (
    <ModalPage
      title="Edit expense"
      description="Change the details, or delete it."
      error={actionData?.error}
    >
      <ExpenseForm book={book} defaults={expense} submitLabel="Save changes" />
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
