import { ConfirmButton } from "@expense/ui";
import { Trash2 } from "lucide-react";
import { Form, Navigate } from "react-router";
import { BudgetForm } from "../../../../components/budgets/budget-form";
import { ModalPage } from "../../../../components/modal-page";
import { send } from "../../../../lib/api.server";
import { useBook } from "../../../../lib/book";
import { budgetName } from "../../../../lib/budget";
import { saveBudget } from "../../../../lib/budget-form.server";
import { redirectWithFlash } from "../../../../lib/flash.server";
import type { Route } from "./+types/edit-budget";

export async function action({ request, params }: Route.ActionArgs) {
  if (request.method !== "DELETE") return saveBudget(request, params.bookId);

  const path = `/api/books/${params.bookId}/budgets/${params.targetId}`;
  return (
    (await send(request, path, { method: "DELETE" })) ?? redirectWithFlash(
      `/books/${params.bookId}/budgets${new URL(request.url).search}`,
      "👍",
      "Budget removed",
    )
  );
}

export default function EditBudget({ params, actionData }: Route.ComponentProps) {
  const book = useBook();
  const budget = book.budgets.find(({ targetId }) => targetId === params.targetId);
  if (!budget) return <Navigate to=".." replace />;

  const name = budgetName(budget);

  return (
    <ModalPage
      title={`Budget for ${name}`}
      description="A new amount also applies to earlier periods."
      error={actionData?.error}
    >
      <BudgetForm book={book} budget={budget} />
      <div className="grid">
        <ConfirmButton
          label="Remove budget"
          icon={<Trash2 className="size-4" />}
          variant="quiet"
          title={`Remove the budget for ${name}?`}
          text="Your expenses stay as they are. Only the limit is removed."
        >
          {(buttons) => <Form method="delete">{buttons}</Form>}
        </ConfirmButton>
      </div>
    </ModalPage>
  );
}
