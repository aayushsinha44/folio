import type { ExpenseInput } from "@folio/shared";
import { AppError } from "../domain/app-error";
import type { ExpenseRepository } from "./ports/expense-repository";
import type { LabelRepository } from "./ports/label-repository";
import type { Metrics } from "./ports/metrics";
import type { PersonRepository } from "./ports/person-repository";

type Target = { bookId: string; userId: string; expenseId?: string };

/** Adds an expense, or changes the one with `expenseId`. */
export class SaveExpense {
  constructor(
    private people: PersonRepository,
    private expenses: ExpenseRepository,
    private labels: LabelRepository,
    private metrics: Metrics,
  ) {}

  async execute({ bookId, userId, expenseId }: Target, { category, tags, ...input }: ExpenseInput) {
    if (expenseId && !(await this.expenses.find(bookId, expenseId))) {
      throw new AppError("not_found", "This expense no longer exists.");
    }

    const people = await this.people.list(bookId);
    if (!people.some(({ id }) => id === input.paidBy)) {
      throw new AppError("invalid", "Choose someone from this book as the person who paid.");
    }

    const [categoryId = ""] = (
      await this.labels.findOrCreate("categories", bookId, [category])
    ).values();
    const tagIds = [...(await this.labels.findOrCreate("tags", bookId, tags)).values()];
    const id = expenseId ?? crypto.randomUUID();

    await this.expenses.save({ ...input, id, bookId, createdBy: userId, categoryId, tagIds });
    if (!expenseId) this.metrics.record("expense_added");
    return { id };
  }
}
