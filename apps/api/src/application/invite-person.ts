import { createLink } from "../domain/invite";
import type { InviteRepository } from "./ports/invite-repository";

export class InvitePerson {
  constructor(private invites: InviteRepository) {}

  execute(bookId: string, userId: string, name: string) {
    const invite = { id: crypto.randomUUID(), bookId, name, createdBy: userId, ...createLink() };
    return this.invites.add(invite);
  }
}
