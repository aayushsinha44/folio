import { redirect } from "react-router";
import { ExpenseForm } from "../../../components/expenses/expense-form";
import { ModalPage } from "../../../components/modal-page";
import { send } from "../../../lib/api.server";
import { bookContext, useBook } from "../../../lib/book";
import { readExpense } from "../../../lib/expense-form.server";
import { timezoneContext, todayIn } from "../../../lib/timezone";
import type { Route } from "./+types/new-expense";

export const loader = ({ context }: Route.LoaderArgs) => ({
  date: todayIn(context.get(timezoneContext)),
  paidBy: context.get(bookContext).personId,
});

export async function action({ request, params }: Route.ActionArgs) {
  const { data: body, error } = await readExpense(request);
  if (!body) return { error };

  const failure = await send(request, `/api/books/${params.bookId}/expenses`, { body });
  return failure ?? redirect(`/books/${params.bookId}/expenses?date=${body.date}`);
}

export default function NewExpense({ loaderData, actionData }: Route.ComponentProps) {
  return (
    <ModalPage
      title="Add expense"
      description="Record something that was paid for."
      error={actionData?.error}
    >
      <ExpenseForm book={useBook()} defaults={loaderData} submitLabel="Add expense" />
    </ModalPage>
  );
}
