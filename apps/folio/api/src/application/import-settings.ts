import type { Book, BookSettings } from "@folio/shared";
import { AppError } from "../domain/app-error";
import { addMissingPeople } from "./add-missing-people";
import type { BookRepository } from "./ports/book-repository";
import type { BudgetRepository } from "./ports/budget-repository";
import type { LabelRepository } from "./ports/label-repository";
import type { PersonRepository } from "./ports/person-repository";

/** Applies settings from a file. Adds what is missing and never removes anything. */
export class ImportSettings {
  constructor(
    private books: BookRepository,
    private people: PersonRepository,
    private labels: LabelRepository,
    private budgets: BudgetRepository,
  ) {}

  async execute(book: Book, settings: BookSettings) {
    if (settings.currency !== book.currency) {
      throw new AppError("invalid", `This file is for ${settings.currency}, but the book uses ${book.currency}.`);
    }

    const { name, period } = settings;
    const people = await addMissingPeople(this.people, book.id, settings.people);
    const [categories, tags] = await Promise.all([
      this.labels.findOrCreate("categories", book.id, settings.categories),
      this.labels.findOrCreate("tags", book.id, settings.tags),
    ]);
    const targets = {
      overall: () => book.id,
      category: (key: string) => categories.get(key),
      person: (key: string) => people.get(key),
      tag: (key: string) => tags.get(key),
    };

    const budgets = settings.budgets.flatMap(({ kind, name, amount, alertAt }) => {
      const targetId = targets[kind](name?.toLowerCase() ?? "");
      return targetId ? [{ targetId, kind, bookId: book.id, amount, alertAt }] : [];
    });

    if (budgets.length > 0) await this.budgets.save(budgets);
    await this.books.update(book.id, { name, period });
  }
}
