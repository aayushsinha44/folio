import { BudgetForm } from "../../../../components/budgets/budget-form";
import { ModalPage } from "../../../../components/modal-page";
import { useBook } from "../../../../lib/book";
import { saveBudget } from "../../../../lib/budget-form";
import type { Route } from "./+types/new-budget";

export const clientAction = ({ request, params }: Route.ClientActionArgs) => saveBudget(request, params.bookId);

export default function NewBudget({ actionData }: Route.ComponentProps) {
  return (
    <ModalPage
      title="Add budget"
      description="You will see how much is left, and when you go over."
      error={actionData?.error}
    >
      <BudgetForm book={useBook()} />
    </ModalPage>
  );
}
