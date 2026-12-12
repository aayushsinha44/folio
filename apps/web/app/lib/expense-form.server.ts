import { check, expenseSchema, toMinorUnits } from "@expense/shared";

export async function readExpense(request: Request) {
  const form = await request.formData();

  return check(expenseSchema, {
    name: form.get("name"),
    amount: toMinorUnits(String(form.get("amount"))),
    category: form.get("category") ?? "",
    tags: form.getAll("tags"),
    paidBy: form.get("paidBy"),
    date: form.get("date"),
  });
}
