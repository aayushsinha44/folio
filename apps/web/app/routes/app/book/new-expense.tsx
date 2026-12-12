import { redirect } from "react-router";
import { ExpenseForm } from "../../../components/expenses/expense-form";
import { FormPage } from "../../../components/form-page";
import { send } from "../../../lib/api.server";
import { useBook } from "../../../lib/book";
import { readExpense } from "../../../lib/expense-form.server";
import { timezoneContext, todayIn } from "../../../lib/timezone";
import { userContext } from "../../../lib/user-context";
import type { Route } from "./+types/new-expense";

export const loader = ({ context }: Route.LoaderArgs) => ({
  date: todayIn(context.get(timezoneContext)),
  paidBy: context.get(userContext).id,
});

export async function action({ request, params }: Route.ActionArgs) {
  const { data: body, error } = await readExpense(request);
  if (!body) return { error };

  const failure = await send(request, `/api/books/${params.bookId}/expenses`, { body });
  return failure ?? redirect(`/books/${params.bookId}?date=${body.date}`);
}

export default function NewExpense({ loaderData, actionData }: Route.ComponentProps) {
  return (
    <FormPage title="Add expense" error={actionData?.error}>
      <ExpenseForm book={useBook()} defaults={loaderData} submitLabel="Add expense" />
    </FormPage>
  );
}
