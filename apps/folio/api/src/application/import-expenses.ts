import { type ImportedExpense, type ImportResult, newExpenses } from "@folio/shared";
import { addMissingPeople } from "./add-missing-people";
import type { ExpenseRepository } from "./ports/expense-repository";
import type { LabelRepository } from "./ports/label-repository";
import type { Metrics } from "./ports/metrics";
import type { PersonRepository } from "./ports/person-repository";

/** Adds expenses from a file, with any people, categories and tags the book does not have. */
export class ImportExpenses {
  constructor(
    private people: PersonRepository,
    private expenses: ExpenseRepository,
    private labels: LabelRepository,
    private metrics: Metrics,
  ) {}

  async execute(bookId: string, userId: string, imported: ImportedExpense[]): Promise<ImportResult> {
    const added = newExpenses(imported, await this.existing(bookId));
    const result = { added: added.length, skipped: imported.length - added.length };
    if (added.length === 0) return result;

    const people = await addMissingPeople(this.people, bookId, added.map(({ paidBy }) => paidBy));
    const [categories, tags] = await Promise.all([
      this.labels.findOrCreate("categories", bookId, added.map(({ category }) => category)),
      this.labels.findOrCreate("tags", bookId, added.flatMap((expense) => expense.tags)),
    ]);

    await this.expenses.addMany(
      added.map(({ name, amount, date, ...expense }) => ({
        id: crypto.randomUUID(),
        bookId,
        createdBy: userId,
        name,
        amount,
        date,
        paidBy: people.get(expense.paidBy.toLowerCase())!,
        categoryId: categories.get(expense.category.toLowerCase())!,
        tagIds: [...new Set(expense.tags.map((tag) => tags.get(tag.toLowerCase())!))],
      })),
    );
    this.metrics.record("expense_added", added.length);
    return result;
  }

  private async existing(bookId: string) {
    const [expenses, people] = await Promise.all([
      this.expenses.list(bookId, {}),
      this.people.list(bookId),
    ]);
    const names = new Map(people.map(({ id, name }) => [id, name]));
    return expenses.map((expense) => ({ ...expense, paidBy: names.get(expense.paidBy) ?? "" }));
  }
}
