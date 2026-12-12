import { ExpenseForm } from "../../../components/expenses/expense-form";
import { ModalPage } from "../../../components/modal-page";
import { send } from "../../../lib/api.server";
import { useBook } from "../../../lib/book";
import { readExpense } from "../../../lib/expense-form.server";
import { redirectWithFlash } from "../../../lib/flash.server";
import { todayIn } from "../../../lib/timezone";
import type { Route } from "./+types/new-expense";

export async function action({ request, params }: Route.ActionArgs) {
  const { data: body, error } = await readExpense(request);
  if (!body) return { error };

  const failure = await send(request, `/api/books/${params.bookId}/expenses`, { body });
  return failure ?? redirectWithFlash(
    `/books/${params.bookId}/expenses?date=${body.date}`,
    "🎉",
    `${body.name} added`,
  );
}

export default function NewExpense({ actionData }: Route.ComponentProps) {
  const book = useBook();

  return (
    <ModalPage
      title="Add expense"
      description="Record something that was paid for."
      error={actionData?.error}
    >
      <ExpenseForm book={book} defaults={{ date: todayIn(), paidBy: book.personId }} submitLabel="Add expense" />
    </ModalPage>
  );
}
