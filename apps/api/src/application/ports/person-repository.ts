import type { EmailChoices, Person, User } from "@folio/shared";

export type Invite = { personId: string; bookId: string; bookName: string; name: string };

export interface PersonRepository {
  list(bookId: string): Promise<Person[]>;
  /** Adds people who have no access to the book. */
  add(bookId: string, names: string[]): Promise<void>;
  /** Lets someone join with this token, or no longer, if it is null. */
  setInvite(bookId: string, personId: string, token: string | null): Promise<void>;
  findInvite(token: string): Promise<Invite | undefined>;
  /** Makes this person the user, under the user's own name, and uses up the invite. */
  join(personId: string, user: User): Promise<void>;
  /** Saves which emails someone wants from a book. */
  setEmailChoices(personId: string, choices: EmailChoices): Promise<void>;
  /** Removes someone who has not joined. */
  remove(bookId: string, personId: string): Promise<void>;
}
