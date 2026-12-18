import type { Profile, User } from "@folio/shared";

export interface UserRepository {
  /** Undefined if there is no such user. */
  find(userId: string): Promise<User | undefined>;
  update(userId: string, profile: Profile): Promise<void>;
}
