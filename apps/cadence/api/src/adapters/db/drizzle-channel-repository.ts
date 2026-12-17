import type { PlatformId } from "@cadence/shared";
import { and, asc, eq, inArray } from "drizzle-orm";
import type { LinkedAccount } from "../../application/ports/channel-provider";
import type { ChannelRepository } from "../../application/ports/channel-repository";
import type { Db } from "./db";
import { channels, postTargets } from "./schema";

/** What may leave the API: never the tokens. */
const visible = { id: channels.id, platform: channels.platform, name: channels.name, handle: channels.handle, avatarUrl: channels.avatarUrl };

export class DrizzleChannelRepository implements ChannelRepository {
  constructor(private db: Db) {}

  list(userId: string) {
    return this.db.select(visible).from(channels).where(eq(channels.userId, userId)).orderBy(asc(channels.platform), asc(channels.name));
  }

  async findMany(userId: string, ids: string[]) {
    if (ids.length === 0) return [];
    return this.db.select(visible).from(channels).where(and(eq(channels.userId, userId), inArray(channels.id, ids)));
  }

  async save(userId: string, platform: PlatformId, { externalId, expiresAt, ...account }: LinkedAccount) {
    const changes = { ...account, tokenExpiresAt: expiresAt, updatedAt: new Date() };
    const [saved] = await this.db
      .insert(channels)
      .values({ id: crypto.randomUUID(), userId, platform, externalId, ...changes })
      .onConflictDoUpdate({ target: [channels.userId, channels.platform, channels.externalId], set: changes })
      .returning(visible);
    return saved!;
  }

  async delete(userId: string, id: string) {
    const [found] = await this.findMany(userId, [id]);
    if (!found) return false;
    await this.db.batch([
      this.db.delete(postTargets).where(eq(postTargets.channelId, id)),
      this.db.delete(channels).where(eq(channels.id, id)),
    ]);
    return true;
  }
}
