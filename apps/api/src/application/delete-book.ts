import { AppError } from "../domain/app-error";
import type { BookRepository, MemberBook } from "./ports/book-repository";

export class DeleteBook {
  constructor(private books: BookRepository) {}

  async execute({ id, role }: MemberBook) {
    if (role !== "admin") {
      throw new AppError("forbidden", "Only the person who created this book can delete it.");
    }

    await this.books.remove(id);
  }
}
