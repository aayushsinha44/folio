import { AppError } from "../domain/app-error";
import type { BudgetRepository } from "./ports/budget-repository";
import type { ExpenseRepository } from "./ports/expense-repository";
import type { PersonRepository } from "./ports/person-repository";

export class RemovePerson {
  constructor(
    private people: PersonRepository,
    private expenses: ExpenseRepository,
    private budgets: BudgetRepository,
  ) {}

  async execute(bookId: string, personId: string) {
    if (await this.expenses.isPayer(personId)) {
      throw new AppError("conflict", "This person has expenses. Change who paid for those first.");
    }

    await this.people.remove(bookId, personId);
    await this.budgets.remove(bookId, personId);
  }
}
