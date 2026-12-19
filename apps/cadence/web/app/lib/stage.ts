import { type Post, type Stage, stageOf } from "@cadence/shared";
import { formatTime } from "./when";

/** The board's columns and the filter on Posts, in order. */
export const stageLabels = [
  { id: "draft", label: "Draft", empty: "No drafts." },
  { id: "scheduled", label: "Scheduled", empty: "Nothing is waiting to go out." },
  { id: "posted", label: "Posted", empty: "Nothing was posted in the last 7 days." },
] as const satisfies { id: Stage; label: string; empty: string }[];

export const hasFailed = (post: Post) => post.targets.some(({ status }) => status === "failed");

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
