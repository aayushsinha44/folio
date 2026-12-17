import { mediaUrl, type Post, platformIds, platforms } from "@cadence/shared";
import { Card, Chip } from "@foundry/ui";
import { Clapperboard } from "lucide-react";
import { Link } from "react-router";

/** The user's posts, newest first. */
export function PostList({ posts }: { posts: Post[] }) {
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
                <p className="flex flex-wrap items-center gap-1.5">
                  {platformIds
                    .filter((platform) => post[platform])
                    .map((platform) => (
                      <Chip key={platform}>{platforms[platform].name}</Chip>
                    ))}
                  <Chip tone="brand">Draft</Chip>
                </p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </Card>
  );
}
