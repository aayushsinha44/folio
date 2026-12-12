import { AppError } from "../domain/app-error";
import { assertUsable } from "../domain/invite";
import type { BookRepository } from "./ports/book-repository";
import type { InviteRepository } from "./ports/invite-repository";

export class AcceptInvite {
  constructor(
    private invites: InviteRepository,
    private books: BookRepository,
  ) {}

  async execute(token: string, userId: string) {
    const invite = assertUsable(await this.invites.findByToken(token));

    if (await this.books.findFor(userId, invite.bookId)) {
      throw new AppError("conflict", "You are already in this book. This invite is for someone else.");
    }

    await this.invites.accept(invite, userId);
    return { bookId: invite.bookId };
  }
}
