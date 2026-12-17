import { type Post, platforms, type TargetState } from "@cadence/shared";
import { Chip } from "@foundry/ui";
import { formatTime } from "../../lib/when";
import { PlatformLogo } from "../platforms/platform-logo";
import { StatusIcon, statusLabels } from "./status-icon";

/** How far a post got on one channel, with the platform's logo. */
export function TargetStatus({ target }: { target: TargetState }) {
  const tone = target.status === "published" ? "brand" : target.status === "failed" ? "danger" : "neutral";
  return (
    <Chip tone={tone}>
      <span className="flex items-center gap-1">
        <PlatformLogo platform={target.platform} className="size-3" />
        {statusLabels[target.status]}
      </span>
    </Chip>
  );
}

/** One channel's status on a tile: its platform's logo and a status icon, named for screen readers. */
export function TargetBadge({ target, channelName }: { target: TargetState; channelName?: string }) {
  const label = `${channelName ?? platforms[target.platform].name}: ${statusLabels[target.status]}`;
  return (
    <span title={label} className="flex items-center gap-0.5 rounded-full bg-surface/90 px-1.5 py-0.5 shadow-xs backdrop-blur-sm">
      <PlatformLogo platform={target.platform} className="size-3.5" />
      <StatusIcon status={target.status} />
      <span className="sr-only">{label}</span>
    </span>
  );
}

/** When a post goes out, while a channel is still waiting for it. */
export function GoesOut({ post }: { post: Pick<Post, "publishAt" | "targets"> }) {
  if (!post.publishAt || !post.targets.some(({ status }) => status === "scheduled")) return null;
  return <p className="text-xs text-muted">Goes out {formatTime(post.publishAt)}</p>;
}
