import type { Channel, Post } from "@cadence/shared";
import { Link } from "react-router";
import { hasFailed, whenOf } from "../../lib/stage";
import { PostThumbnail } from "../posts/post-thumbnail";
import { TargetBadge } from "../posts/target-status";

/** A post on the board: a small thumbnail beside its title, its time and each channel's status. Red if a channel failed. */
export function BoardCard({ post, channels }: { post: Post; channels: Channel[] }) {
  const failed = hasFailed(post);

  return (
    <Link
      to={`/posts/${post.id}`}
      className={`group flex gap-3 rounded-lg border bg-surface p-2 shadow-xs focus-visible:outline-2 focus-visible:outline-brand ${failed ? "border-danger" : "border-line hover:border-line-strong"}`}
    >
      <div className="aspect-[9/16] w-12 shrink-0 self-start overflow-hidden rounded-md bg-subtle">
        <PostThumbnail post={post} />
      </div>
      <div className="min-w-0 flex-1 space-y-1">
        <p className="line-clamp-2 text-sm leading-snug font-medium">{post.title}</p>
        {post.publishAt && <p className={`text-xs ${failed ? "text-danger-ink" : "text-muted"}`}>{whenOf(post)}</p>}
        <div className="flex flex-wrap gap-1">
          {post.targets.map((target) => (
            <TargetBadge key={target.channelId} target={target} channelName={channels.find(({ id }) => id === target.channelId)?.name} />
          ))}
        </div>
      </div>
    </Link>
  );
}
