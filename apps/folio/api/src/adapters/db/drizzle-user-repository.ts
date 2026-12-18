import type { Currency, Profile, User } from "@folio/shared";
import { eq } from "drizzle-orm";
import type { UserRepository } from "../../application/ports/user-repository";
import type { Db } from "./db";
import { users } from "./schema";

export class DrizzleUserRepository implements UserRepository {
  constructor(private db: Db) {}

  async find(userId: string) {
    const user = await this.db
      .select({ id: users.id, name: users.name, email: users.email, emailVerified: users.emailVerified, currency: users.currency })
      .from(users)
      .where(eq(users.id, userId))
      .get();
    return user && { ...user, currency: (user.currency ?? null) as Currency | null };
  }

  async update(userId: string, profile: Profile) {
    await this.db.update(users).set(profile).where(eq(users.id, userId));
  }
}
