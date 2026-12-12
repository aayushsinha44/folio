import type { Profile } from "@expense/shared";
import { eq } from "drizzle-orm";
import type { UserRepository } from "../../application/ports/user-repository";
import type { Db } from "./db";
import { users } from "./schema";

export class DrizzleUserRepository implements UserRepository {
  constructor(private db: Db) {}

  async update(userId: string, profile: Profile) {
    await this.db.update(users).set(profile).where(eq(users.id, userId));
  }
}
