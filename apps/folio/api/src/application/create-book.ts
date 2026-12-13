import { type Book, DEFAULT_ALERTS, type NewBook, type User } from "@folio/shared";
import type { BookRepository } from "./ports/book-repository";
import type { BudgetRepository } from "./ports/budget-repository";
import type { Metrics } from "./ports/metrics";

export class CreateBook {
  constructor(
    private books: BookRepository,
    private budgets: BudgetRepository,
    private metrics: Metrics,
  ) {}

  async execute(user: User, { budget, ...input }: NewBook): Promise<Book> {
    const book = { id: crypto.randomUUID(), ...input };
    await this.books.add(book, user);
    this.metrics.record("book_created");

    if (budget) {
      const { id } = book;
      await this.budgets.save([{ targetId: id, kind: "overall", bookId: id, amount: budget, alertAt: DEFAULT_ALERTS }]);
    }
    return book;
  }
}
