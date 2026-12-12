import type { BookDetails } from "@expense/shared";
import type { MemberBook } from "./ports/book-repository";
import type { BudgetRepository } from "./ports/budget-repository";
import type { LabelRepository } from "./ports/label-repository";
import type { PersonRepository } from "./ports/person-repository";

export class GetBookDetails {
  constructor(
    private people: PersonRepository,
    private labels: LabelRepository,
    private budgets: BudgetRepository,
  ) {}

  async execute(book: MemberBook): Promise<BookDetails> {
    const [people, categories, tags, budgets] = await Promise.all([
      this.people.list(book.id),
      this.labels.names("categories", book.id),
      this.labels.names("tags", book.id),
      this.budgets.list(book.id),
    ]);

    return { ...book, people, categories, tags, budgets };
  }
}
