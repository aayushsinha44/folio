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

  async claim(id: string, now: Date) {
    const due = this.db.select({ id: posts.id }).from(posts).where(lte(posts.publishAt, now));
    const [claimed] = await this.db
      .update(postTargets)
      .set({ status: "posting", startedAt: now, updatedAt: now })
      .where(and(eq(postTargets.id, id), eq(postTargets.status, "scheduled"), inArray(postTargets.postId, due)))
      .returning({ id: postTargets.id });
    if (!claimed) return undefined;
    const [row] = await selectDue(this.db).where(eq(postTargets.id, id));
    return row && toDue(row);
  }

  async findProcessing(id: string) {
    const [row] = await selectDue(this.db).where(and(eq(postTargets.id, id), eq(postTargets.status, "processing")));
    return row && toDue(row);
  }

  async dueBy(until: Date) {
    const rows = await this.db
      .select({ id: postTargets.id, publishAt: posts.publishAt })
      .from(postTargets)
      .innerJoin(posts, eq(posts.id, postTargets.postId))
      .where(and(eq(postTargets.status, "scheduled"), lte(posts.publishAt, until)))
      .orderBy(asc(posts.publishAt));
    return rows.flatMap(({ id, publishAt }) => (publishAt ? [{ id, publishAt }] : []));
  }

  async staleProcessing(before: Date) {
    const rows = await this.db
      .select({ id: postTargets.id })
      .from(postTargets)
      .where(and(eq(postTargets.status, "processing"), lt(postTargets.updatedAt, before)));
    return rows.map(({ id }) => id);
  }

  async update(id: string, changes: TargetChanges) {
    await this.db.update(postTargets).set({ ...changes, updatedAt: new Date() }).where(eq(postTargets.id, id));
  }

  async allPublished(postId: string) {
    const rows = await this.db.select({ status: postTargets.status }).from(postTargets).where(eq(postTargets.postId, postId));
    return rows.length > 0 && rows.every(({ status }) => status === "published");
  }

  async stuckPosting(startedBefore: Date) {
    const rows = await this.db
      .select({ id: postTargets.id })
      .from(postTargets)
      .where(and(eq(postTargets.status, "posting"), lt(postTargets.startedAt, startedBefore)));
    return rows.map(({ id }) => id);
  }

  async failIfStuck(id: string, startedBefore: Date, error: string) {
    const failed = await this.db
      .update(postTargets)
      .set({ status: "failed", error, updatedAt: new Date() })
      .where(and(eq(postTargets.id, id), eq(postTargets.status, "posting"), lt(postTargets.startedAt, startedBefore)))
      .returning({ id: postTargets.id });
    return failed.length > 0;
  }
}
