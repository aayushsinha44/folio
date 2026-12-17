import type { Post } from "@cadence/shared";
import { dayKey } from "./calendar";

/** Posts by the day they go out, in the person's timezone, earliest first. Drafts have no day. */
export function postsByDay(posts: Post[]) {
  const days = new Map<string, Post[]>();
  const sorted = [...posts].sort((a, b) => (a.publishAt ?? "").localeCompare(b.publishAt ?? ""));
  for (const post of sorted) {
    if (!post.publishAt) continue;
    const key = dayKey(new Date(post.publishAt));
    days.set(key, [...(days.get(key) ?? []), post]);
  }
  return days;
}
