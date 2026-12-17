import type { Media } from "./media";

/** Every platform a post can go to. A new one is added here, then gets its settings in post.ts. */
export const platformIds = ["youtube", "instagram"] as const;
export type PlatformId = (typeof platformIds)[number];

type Limits = { maxBytes: number; minSeconds: number; maxSeconds: number };

export const platforms: Record<PlatformId, { name: string; video: Limits }> = {
  youtube: { name: "YouTube", video: { maxBytes: 256 * 1024 ** 3, minSeconds: 1, maxSeconds: 12 * 60 * 60 } },
  instagram: { name: "Instagram", video: { maxBytes: 300 * 1024 ** 2, minSeconds: 3, maxSeconds: 15 * 60 } },
};

/** Why a platform cannot take this video, or nothing if it can. */
export function videoProblem(platform: PlatformId, video: Pick<Media, "size" | "durationMs">) {
  const { name, video: limits } = platforms[platform];
  const seconds = (video.durationMs ?? 0) / 1000;

  if (video.size > limits.maxBytes) return `${name} takes videos of ${limits.maxBytes / 1024 ** 2} MB or less.`;
  if (seconds < limits.minSeconds) return `${name} takes videos of ${limits.minSeconds} seconds or more.`;
  if (seconds > limits.maxSeconds) return `${name} takes videos of ${limits.maxSeconds / 60} minutes or less.`;
  return undefined;
}

/** YouTube shows a video as a Short when it is up to 3 minutes long, and square or upright. */
export const isShort = ({ durationMs, width, height }: Pick<Media, "durationMs" | "width" | "height">) =>
  durationMs !== null && durationMs <= 180_000 && (width ?? 0) <= (height ?? 0);

const minutesOf = (ms: number) => `${Math.floor(ms / 60_000)}:${String(Math.round((ms % 60_000) / 1000)).padStart(2, "0")}`;

/** Why YouTube would not make this video a Short, or nothing. */
export function shortProblem(video: Pick<Media, "durationMs" | "width" | "height">) {
  if (isShort(video)) return undefined;
  return `YouTube only makes upright or square videos of up to 3 minutes into Shorts. This one is ${video.width}×${video.height}, ${minutesOf(video.durationMs ?? 0)} long.`;
}

/** YouTube has no setting for Shorts, so "#Shorts" in the description asks for one, unless the title or description has it. */
export const withShortsTag = (title: string, description: string) =>
  /#shorts\b/i.test(`${title} ${description}`) ? description : [description, "#Shorts"].filter(Boolean).join("\n\n");

/** The categories YouTube offers for uploads. "People & Blogs" is its own default. */
export const youtubeCategories = [
  { value: "1", label: "Film & Animation" },
  { value: "2", label: "Autos & Vehicles" },
  { value: "10", label: "Music" },
  { value: "15", label: "Pets & Animals" },
  { value: "17", label: "Sports" },
  { value: "19", label: "Travel & Events" },
  { value: "20", label: "Gaming" },
  { value: "22", label: "People & Blogs" },
  { value: "23", label: "Comedy" },
  { value: "24", label: "Entertainment" },
  { value: "25", label: "News & Politics" },
  { value: "26", label: "Howto & Style" },
  { value: "27", label: "Education" },
  { value: "28", label: "Science & Technology" },
  { value: "29", label: "Nonprofits & Activism" },
] as const;

export const youtubePrivacy = [
  { value: "public", label: "Public" },
  { value: "unlisted", label: "Unlisted" },
  { value: "private", label: "Private" },
] as const;

/**
 * How long YouTube counts the tags: their characters, a separator between each, and quotes
 * around a tag with a space in it. It allows 500.
 */
export const youtubeTagsLength = (tags: string[]) =>
  tags.reduce((sum, tag) => sum + tag.length + (tag.includes(" ") ? 2 : 0), Math.max(tags.length - 1, 0));

/** The Instagram caption when none is written: the description, then the tags as hashtags. */
export function defaultCaption(description: string, tags: string[]) {
  const hashtags = tags.map((tag) => `#${tag.replace(/[^\p{L}\p{N}_]/gu, "")}`).join(" ");
  return [description, hashtags].filter(Boolean).join("\n\n");
}

const count = (text: string, pattern: RegExp) => text.match(pattern)?.length ?? 0;

/** Why Instagram would refuse this caption, or nothing. */
export function captionProblem(caption: string) {
  if (caption.length > 2200) return "Instagram captions can have 2,200 characters at most.";
  if (count(caption, /#[\p{L}\p{N}_]+/gu) > 30) return "Instagram captions can have 30 hashtags at most.";
  if (count(caption, /@[\w.]+/g) > 20) return "Instagram captions can mention 20 accounts at most.";
  return undefined;
}
