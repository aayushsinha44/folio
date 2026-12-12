import { budgetSchema, check, toMinorUnits } from "@folio/shared";
import { send } from "./api.server";
import { redirectWithFlash } from "./flash.server";

/** Saves the budget form, for a new budget or an existing one. */
export async function saveBudget(request: Request, bookId: string) {
  const form = await request.formData();
  const { data: body, error } = check(budgetSchema, {
    kind: form.get("kind"),
    name: form.get("name") ?? "",
    personId: form.get("personId") ?? "",
    amount: toMinorUnits(String(form.get("amount"))),
    alertAt: form.getAll("alertAt").filter(Boolean).map(Number),
  });
  if (!body) return { error };

  const failure = await send(request, `/api/books/${bookId}/budgets`, { method: "PUT", body });
  return failure ?? redirectWithFlash(`/books/${bookId}/budgets${new URL(request.url).search}`, "🎯", "Budget saved");
}
