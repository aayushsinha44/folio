import type { Book, NewBook, User } from "@expense/shared";
import type { BookRepository } from "./ports/book-repository";
import type { BudgetRepository } from "./ports/budget-repository";

export class CreateBook {
  constructor(
    private books: BookRepository,
    private budgets: BudgetRepository,
  ) {}

  async execute(user: User, { budget, ...input }: NewBook): Promise<Book> {
    const book = { id: crypto.randomUUID(), ...input };
    await this.books.add(book, user);

    if (budget) {
      const { id } = book;
      await this.budgets.save([{ targetId: id, kind: "overall", bookId: id, amount: budget }]);
    }
    return book;
  }
}
