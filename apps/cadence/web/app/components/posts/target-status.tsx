import type { Post, TargetState } from "@cadence/shared";
import { Chip } from "@foundry/ui";
import { formatTime } from "../../lib/when";

const labels: Record<TargetState["status"], string> = {
  draft: "Draft",
  scheduled: "Scheduled",
  posting: "Posting",
  processing: "Processing",
  published: "Published",
  failed: "Failed",
};

/** How far a post got on one channel, in a word. */
export function TargetStatus({ target }: { target: TargetState }) {
  const tone = target.status === "published" ? "brand" : target.status === "failed" ? "danger" : "neutral";
  return <Chip tone={tone}>{labels[target.status]}</Chip>;
}

/** When a post goes out, while a channel is still waiting for it. */
export function GoesOut({ post }: { post: Pick<Post, "publishAt" | "targets"> }) {
  if (!post.publishAt || !post.targets.some(({ status }) => status === "scheduled")) return null;
  return <p className="text-xs text-muted">Goes out {formatTime(post.publishAt)}</p>;
}
