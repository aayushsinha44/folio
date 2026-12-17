import type { Post, PostInput, Target, TargetState } from "@cadence/shared";
import { and, desc, eq, getTableColumns, or, sql } from "drizzle-orm";
import type { PostRepository } from "../../application/ports/post-repository";
import type { Db } from "./db";
import { posts, postTargets } from "./schema";

type PostRow = typeof posts.$inferSelect;

/** The order the channels were chosen in: SQLite keeps rows in the order they were added. */
const chosenOrder = sql`${postTargets}.rowid`;
type TargetRow = typeof postTargets.$inferSelect;

const toPost = ({ userId, createdAt, updatedAt, publishAt, ...row }: PostRow, targets: TargetRow[]): Post => ({
  ...row,
  createdAt: createdAt.toISOString(),
  publishAt: publishAt?.toISOString() ?? null,
  targets: targets.map(
    ({ channelId, platform, settings, status, url, error }) => ({ channelId, platform, settings, status, url, error }) as TargetState,
  ),
});

export class DrizzlePostRepository implements PostRepository {
  constructor(private db: Db) {}

  async list(userId: string) {
    const [rows, targets] = await Promise.all([
      this.db.select().from(posts).where(eq(posts.userId, userId)).orderBy(desc(posts.createdAt), posts.id),
      this.db
        .select(getTableColumns(postTargets))
        .from(postTargets)
        .innerJoin(posts, eq(posts.id, postTargets.postId))
        .where(eq(posts.userId, userId))
        .orderBy(chosenOrder),
    ]);
    return rows.map((row) => toPost(row, targets.filter((target) => target.postId === row.id)));
  }

  async find(userId: string, id: string) {
    const [[row], targets] = await Promise.all([
      this.db.select().from(posts).where(and(eq(posts.userId, userId), eq(posts.id, id))),
      this.db.select().from(postTargets).where(eq(postTargets.postId, id)).orderBy(chosenOrder),
    ]);
    return row && toPost(row, targets);
  }

  async save(userId: string, id: string, { targets: chosen, when, ...details }: PostInput, publishAt: Date | null) {
    const post = { ...details, publishAt };
    const values = { id, userId, ...post };
    const status = publishAt ? ("scheduled" as const) : ("draft" as const);
    const targets = chosen.map((target: Target) => ({ id: crypto.randomUUID(), postId: id, ...target, status }));

    await this.db.batch([
      this.db.insert(posts).values(values).onConflictDoUpdate({ target: posts.id, set: { ...post, updatedAt: new Date() } }),
      this.db.delete(postTargets).where(eq(postTargets.postId, id)),
      ...targets.map((target) => this.db.insert(postTargets).values(target)),
    ]);
    return { targetIds: targets.map(({ id }) => id) };
  }

  async usesMedia(userId: string, mediaId: string) {
    const [row] = await this.db
      .select({ id: posts.id })
      .from(posts)
      .where(and(eq(posts.userId, userId), or(eq(posts.videoId, mediaId), eq(posts.thumbnailId, mediaId))))
      .limit(1);
    return row !== undefined;
  }

  async retryFailed(id: string, now: Date) {
    const [retried] = await this.db.batch([
      this.db
        .update(postTargets)
        .set({ status: "scheduled", attempts: 0, error: null, containerId: null, updatedAt: now })
        .where(and(eq(postTargets.postId, id), eq(postTargets.status, "failed")))
        .returning({ id: postTargets.id }),
      this.db.update(posts).set({ publishAt: now, updatedAt: now }).where(eq(posts.id, id)),
    ]);
    return { targetIds: retried.map(({ id: targetId }) => targetId) };
  }

  async delete(id: string) {
    await this.db.batch([
      this.db.delete(postTargets).where(eq(postTargets.postId, id)),
      this.db.delete(posts).where(eq(posts.id, id)),
    ]);
  }
}
