import { mediaUrl, type Post } from "@cadence/shared";
import { Clapperboard } from "lucide-react";

/** A post's thumbnail, or an icon if it has none. Fills what it is in, and grows when its `group` is hovered. */
export function PostThumbnail({ post }: { post: Post }) {
  if (post.thumbnailId) {
    return <img src={mediaUrl(post.thumbnailId)} alt="" className="size-full object-cover transition-transform group-hover:scale-105" />;
  }
  return (
    <span className="flex size-full items-center justify-center text-muted">
      <Clapperboard className="size-6" />
    </span>
  );
}
