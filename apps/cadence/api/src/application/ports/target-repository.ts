import type { PostInput, Target, TargetStatus } from "@cadence/shared";

/** A post on one channel, with what the scheduler needs to post it. */
export type DueTarget = Target & {
  id: string;
  postId: string;
  attempts: number;
  containerId: string | null;
  post: Pick<PostInput, "title" | "description" | "tags" | "madeWithAi" | "videoId" | "thumbnailId">;
};

export type TargetChanges = Partial<{
  status: TargetStatus;
  attempts: number;
  containerId: string | null;
  externalId: string;
  url: string;
  error: string | null;
}>;

/** What the scheduler reads and changes. Every post is anyone's here, as it runs without a user. */
export interface TargetRepository {
  /** Takes up to `limit` targets that are due, marking them `posting`, so that no other run takes them. */
  claimDue(now: Date, limit: number): Promise<DueTarget[]>;
  /** Targets still processing on their platform. */
  processing(limit: number): Promise<DueTarget[]>;
  update(id: string, changes: TargetChanges): Promise<void>;
  /** Whether the post went out on every channel it was for. */
  allPublished(postId: string): Promise<boolean>;
  /** Fails targets whose run stopped while posting before `startedBefore`, as trying again could post twice. */
  failStuck(startedBefore: Date, error: string): Promise<void>;
}
