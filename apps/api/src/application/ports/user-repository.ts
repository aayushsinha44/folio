import type { Profile } from "@folio/shared";

export interface UserRepository {
  update(userId: string, profile: Profile): Promise<void>;
}
