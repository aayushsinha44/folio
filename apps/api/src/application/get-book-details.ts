import type { Book, BookDetails } from "@expense/shared";
import type { BookRepository } from "./ports/book-repository";
import type { LabelRepository } from "./ports/label-repository";

export class GetBookDetails {
  constructor(
    private books: BookRepository,
    private labels: LabelRepository,
  ) {}

  async execute(book: Book): Promise<BookDetails> {
    const [people, categories, tags] = await Promise.all([
      this.books.people(book.id),
      this.labels.names("categories", book.id),
      this.labels.names("tags", book.id),
    ]);

    return { ...book, people, categories, tags };
  }
}
