import type { Person } from "@expense/shared";

export type Invite = { personId: string; bookId: string; bookName: string; name: string };

export interface PersonRepository {
  list(bookId: string): Promise<Person[]>;
  /** Adds someone who has no access to the book. */
  add(bookId: string, name: string): Promise<void>;
  /** Lets someone join with this token, or no longer, if it is null. */
  setInvite(bookId: string, personId: string, token: string | null): Promise<void>;
  findInvite(token: string): Promise<Invite | undefined>;
  /** Gives the user access as this person, and uses up the invite. */
  join(personId: string, userId: string): Promise<void>;
  /** Removes someone who has not joined. */
  remove(bookId: string, personId: string): Promise<void>;
}
