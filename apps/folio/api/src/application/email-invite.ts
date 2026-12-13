import type { User } from "@folio/shared";
import { AppError } from "../domain/app-error";
import type { MemberBook } from "./ports/book-repository";
import type { InviteContent } from "./ports/email-content";
import type { Email, EmailSender } from "./ports/email-sender";
import type { PersonRepository } from "./ports/person-repository";

/** Emails someone the link to join a book, and turns the link on if needed. */
export class EmailInvite {
  constructor(
    private people: PersonRepository,
    private emails: EmailSender,
    private write: (content: InviteContent) => Promise<Email>,
  ) {}

  async execute(user: User, book: MemberBook, personId: string, address: string) {
    if (!user.emailVerified) {
      throw new AppError("forbidden", "Confirm your own email first, in your profile settings.");
    }

    const person = (await this.people.list(book.id)).find(({ id }) => id === personId);
    if (!person || person.access === "joined") {
      throw new AppError("not_found", "This person cannot be invited.");
    }

    const token = person.inviteToken ?? crypto.randomUUID();
    if (!person.inviteToken) await this.people.setInvite(book.id, personId, token);

    const { name } = person;
    const email = await this.write({ inviter: user.name, bookName: book.name, name, token });
    try {
      await this.emails.send(address, email);
    } catch (error) {
      console.error(error);
      throw new AppError("unavailable", "The email could not be sent. Copy the link and share it yourself.");
    }
  }
}
