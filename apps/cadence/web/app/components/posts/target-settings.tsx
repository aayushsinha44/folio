import { captionOf, type Post, type TargetState, youtubeCategories, youtubePrivacy } from "@cadence/shared";

const labelOf = (options: readonly { value: string; label: string }[], value: string) =>
  options.find((option) => option.value === value)?.label ?? value;

/** A channel's settings for a post, in words, to read once the post can no longer change. */
export function TargetSettings({ target, post }: { target: TargetState; post: Post }) {
  if (target.platform === "youtube") {
    const { privacy, categoryId, short, madeForKids, notifySubscribers } = target.settings;
    const facts = [
      labelOf(youtubePrivacy, privacy),
      labelOf(youtubeCategories, categoryId),
      short ? "Short" : "Regular video",
      madeForKids ? "Made for kids" : "Not made for kids",
      notifySubscribers ? "Subscribers told" : "Subscribers not told",
    ];
    return <p className="text-xs text-muted">{facts.join(" · ")}</p>;
  }

  return (
    <div className="space-y-1 text-xs text-muted">
      <p>{target.settings.shareToFeed ? "In the Reels tab and the feed" : "In the Reels tab only"}</p>
      <p className="whitespace-pre-line text-ink">{captionOf(post, target.settings)}</p>
    </div>
  );
}
