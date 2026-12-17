import { and, asc, eq, inArray, lte, lt } from "drizzle-orm";
import type { DueTarget, TargetChanges, TargetRepository } from "../../application/ports/target-repository";
import type { Db } from "./db";
import { posts, postTargets } from "./schema";

const due = {
  id: postTargets.id,
  postId: postTargets.postId,
  channelId: postTargets.channelId,
  platform: postTargets.platform,
  settings: postTargets.settings,
  attempts: postTargets.attempts,
  containerId: postTargets.containerId,
  title: posts.title,
  description: posts.description,
  tags: posts.tags,
  madeWithAi: posts.madeWithAi,
  videoId: posts.videoId,
  thumbnailId: posts.thumbnailId,
};

const selectDue = (db: Db) => db.select(due).from(postTargets).innerJoin(posts, eq(posts.id, postTargets.postId));

type Row = Awaited<ReturnType<typeof selectDue>>[number];

const toDue = ({ title, description, tags, madeWithAi, videoId, thumbnailId, ...target }: Row) =>
  ({ ...target, post: { title, description, tags, madeWithAi, videoId, thumbnailId } }) as DueTarget;

export class DrizzleTargetRepository implements TargetRepository {
  constructor(private db: Db) {}

  async claimDue(now: Date, limit: number) {
    const candidates = await selectDue(this.db)
      .where(and(eq(postTargets.status, "scheduled"), lte(posts.publishAt, now)))
      .orderBy(asc(posts.publishAt))
      .limit(limit);
    if (candidates.length === 0) return [];

    // Only the targets still scheduled are taken, so two runs never post the same one.
    const claimed = await this.db
      .update(postTargets)
      .set({ status: "posting", startedAt: now, updatedAt: now })
      .where(and(inArray(postTargets.id, candidates.map(({ id }) => id)), eq(postTargets.status, "scheduled")))
      .returning({ id: postTargets.id });
    const ids = new Set(claimed.map(({ id }) => id));
    return candidates.filter(({ id }) => ids.has(id)).map(toDue);
  }

  async processing(limit: number) {
    const rows = await selectDue(this.db).where(eq(postTargets.status, "processing")).limit(limit);
    return rows.map(toDue);
  }

  async update(id: string, changes: TargetChanges) {
    await this.db.update(postTargets).set({ ...changes, updatedAt: new Date() }).where(eq(postTargets.id, id));
  }

  async allPublished(postId: string) {
    const rows = await this.db.select({ status: postTargets.status }).from(postTargets).where(eq(postTargets.postId, postId));
    return rows.length > 0 && rows.every(({ status }) => status === "published");
  }

  async failStuck(startedBefore: Date, error: string) {
    await this.db
      .update(postTargets)
      .set({ status: "failed", error, updatedAt: new Date() })
      .where(and(eq(postTargets.status, "posting"), lt(postTargets.startedAt, startedBefore)));
  }
}
