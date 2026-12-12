import type { User } from "@expense/shared";
import { AppError } from "../domain/app-error";
import type { GetInvite } from "./get-invite";
import type { BookRepository } from "./ports/book-repository";
import type { PersonRepository } from "./ports/person-repository";

export class JoinBook {
  constructor(
    private getInvite: GetInvite,
    private people: PersonRepository,
    private books: BookRepository,
  ) {}

  async execute(token: string, user: User) {
    const { personId, bookId } = await this.getInvite.execute(token);

    if (await this.books.findFor(user.id, bookId)) {
      throw new AppError("conflict", "You are already in this book. This invite is for someone else.");
    }

    await this.people.join(personId, user);
  }
}
