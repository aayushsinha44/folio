import type { Profile } from "@expense/shared";

export interface UserRepository {
  update(userId: string, profile: Profile): Promise<void>;
}
