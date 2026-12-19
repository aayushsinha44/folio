import type { Post } from "@cadence/shared";
import { formatTime } from "./when";

/** The board's columns, in order. */
export const stages = [
  { id: "draft", label: "Draft", empty: "No drafts." },
  { id: "scheduled", label: "Scheduled", empty: "Nothing is waiting to go out." },
  { id: "posted", label: "Posted", empty: "Nothing was posted in this time." },
] as const;
export type Stage = (typeof stages)[number]["id"];

export const hasFailed = (post: Post) => post.targets.some(({ status }) => status === "failed");

/** Scheduled until it is out on every channel, so one that failed or is going out still shows as work to do. */
export function stageOf({ publishAt, targets }: Post): Stage {
  if (!publishAt) return "draft";
  const isOut = targets.every(({ status }) => status === "published") && new Date(publishAt) <= new Date();
  return isOut ? "posted" : "scheduled";
}

/** When a post went or goes out, or that it is a draft, in a few words. */
export function whenOf(post: Post) {
  if (!post.publishAt) return "Draft";
  const time = formatTime(post.publishAt);
  if (hasFailed(post)) return `Failed ${time}`;
  if (stageOf(post) === "posted") return `Posted ${time}`;
  return post.targets.some(({ status }) => status === "posting" || status === "processing") ? "Going out now" : `Goes out ${time}`;
}

const byTime = (a: Post, b: Post) => (a.publishAt ?? "").localeCompare(b.publishAt ?? "");

/** Posts by stage: drafts newest first as they come, failed ones then the next to go out, and the last posted first. */
export function postsByStage(posts: Post[]): Record<Stage, Post[]> {
  const on = (stage: Stage) => posts.filter((post) => stageOf(post) === stage);
  return {
    draft: on("draft"),
    scheduled: on("scheduled").sort((a, b) => Number(hasFailed(b)) - Number(hasFailed(a)) || byTime(a, b)),
    posted: on("posted").sort((a, b) => byTime(b, a)),
  };
}
