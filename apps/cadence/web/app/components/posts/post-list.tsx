import { type Channel, mediaUrl, type Post } from "@cadence/shared";
import { GoesOut, TargetStatus } from "./target-status";
import { Card, Chip } from "@foundry/ui";
import { Clapperboard } from "lucide-react";
import { Link } from "react-router";

/** The user's posts, newest first. */
export function PostList({ posts, channels }: { posts: Post[]; channels: Channel[] }) {
  const nameOf = (id: string) => channels.find((channel) => channel.id === id)?.name;

  return (
    <Card flush>
      <ul className="divide-y divide-line">
        {posts.map((post) => (
          <li key={post.id}>
            <Link to={`/posts/${post.id}`} className="flex items-center gap-4 px-5 py-3 hover:bg-subtle">
              {post.thumbnailId ? (
                <img src={mediaUrl(post.thumbnailId)} alt="" className="h-16 w-9 shrink-0 rounded-md object-cover" />
              ) : (
                <span className="flex h-16 w-9 shrink-0 items-center justify-center rounded-md bg-subtle text-muted">
                  <Clapperboard className="size-4" />
                </span>
              )}
              <div className="min-w-0 space-y-1.5">
                <p className="truncate font-medium">{post.title}</p>
                <GoesOut post={post} />
                <p className="flex flex-wrap items-center gap-1.5">
                  {post.targets.map((target) => (
                    <span key={target.channelId} className="flex items-center gap-1">
                      <Chip>{nameOf(target.channelId)}</Chip>
                      <TargetStatus target={target} />
                    </span>
                  ))}
                </p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </Card>
  );
}
