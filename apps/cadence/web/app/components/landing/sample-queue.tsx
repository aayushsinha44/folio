import type { Post } from "@cadence/shared";
import { Card } from "@foundry/ui";
import { postsByStage, whenOf } from "../../lib/stage";
import { PostThumbnail } from "../posts/post-thumbnail";
import { TargetBadge } from "../posts/target-status";

/** The next posts to go out and the last one posted, with each channel's logo and status. */
export function SampleQueue({ posts }: { posts: Post[] }) {
  const { scheduled, posted } = postsByStage(posts);

  return (
    <Card flush>
      <div className="border-b border-line px-5 py-4">
        <p className="font-semibold">This week</p>
        <p className="text-sm text-muted">3 going out, 1 posted</p>
      </div>
      <ul className="divide-y divide-line">
        {[...scheduled.slice(0, 3), ...posted.slice(0, 1)].map((post) => (
          <li key={post.id} className="flex items-center gap-4 px-5 py-3 text-sm">
            <div className="aspect-[9/16] w-9 shrink-0 overflow-hidden rounded-md">
              <PostThumbnail post={post} />
            </div>
            <div className="min-w-0 flex-1 space-y-0.5">
              <p className="truncate font-medium">{post.title}</p>
              <p className="text-xs text-muted">{whenOf(post)}</p>
            </div>
            <span className="flex shrink-0 gap-1">
              {post.targets.map((target) => (
                <TargetBadge key={target.channelId} target={target} />
              ))}
            </span>
          </li>
        ))}
      </ul>
    </Card>
  );
}
