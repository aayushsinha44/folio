import type { BookDetails } from "@expense/shared";
import type { MemberBook } from "./ports/book-repository";
import type { LabelRepository } from "./ports/label-repository";
import type { PersonRepository } from "./ports/person-repository";

export class GetBookDetails {
  constructor(
    private people: PersonRepository,
    private labels: LabelRepository,
  ) {}

  async execute(book: MemberBook): Promise<BookDetails> {
    const [people, categories, tags] = await Promise.all([
      this.people.list(book.id),
      this.labels.names("categories", book.id),
      this.labels.names("tags", book.id),
    ]);

    return { ...book, people, categories, tags };
  }
}
