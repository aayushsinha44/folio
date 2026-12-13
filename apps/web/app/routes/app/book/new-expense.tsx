import { ExpenseForm } from "../../../components/expenses/expense-form";
import { ModalPage } from "../../../components/modal-page";
import { send } from "../../../lib/api";
import { useBook } from "../../../lib/book";
import { readExpense } from "../../../lib/expense-form";
import { redirectWithFlash } from "../../../lib/flash";
import { today } from "../../../lib/today";
import type { Route } from "./+types/new-expense";

export async function clientAction({ request, params }: Route.ClientActionArgs) {
  const { data: body, error } = await readExpense(request);
  if (!body) return { error };

  const failure = await send(`/api/books/${params.bookId}/expenses`, { body });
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
      <ExpenseForm book={book} defaults={{ date: today(), paidBy: book.personId }} submitLabel="Add expense" />
    </ModalPage>
  );
}
