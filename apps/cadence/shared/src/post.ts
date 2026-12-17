import { z } from "zod";
import type { Media } from "./media";
import { captionProblem, defaultCaption, youtubeCategories, youtubePrivacy, youtubeTagsLength } from "./platforms";

const noAngles = (text: string) => !/[<>]/.test(text);
const angles = "YouTube does not allow < or >";

const answer = (message: string) => z.boolean(message);

export const youtubeSettingsSchema = z.object({
  privacy: z.enum(youtubePrivacy.map(({ value }) => value) as ["public", "unlisted", "private"]),
  categoryId: z.enum(youtubeCategories.map(({ value }) => value) as [string, ...string[]], "Choose a category"),
  /** Required by YouTube, for children's privacy law. Instagram has no such setting. */
  madeForKids: answer("Say whether the video is made for kids"),
  notifySubscribers: z.boolean(),
});

export const instagramSettingsSchema = z.object({
  /** Empty for the default: the description, then the tags as hashtags. */
  caption: z.string().trim(),
  shareToFeed: z.boolean(),
});

/** A post on one channel. The API checks that the channel is the user's, and on this platform. */
export const targetSchema = z.discriminatedUnion("platform", [
  z.object({ channelId: z.string().min(1), platform: z.literal("youtube"), settings: youtubeSettingsSchema }),
  z.object({ channelId: z.string().min(1), platform: z.literal("instagram"), settings: instagramSettingsSchema }),
]);

export const postSchema = z
  .object({
    videoId: z.string().min(1, "Upload a video, and wait until it has finished"),
    thumbnailId: z.string().min(1).nullable(),
    title: z.string().trim().min(1, "Enter a title").max(100, "Use 100 characters or fewer").refine(noAngles, angles),
    description: z.string().trim().max(5000, "Use 5,000 characters or fewer").refine(noAngles, angles),
    tags: z
      .array(z.string().trim().min(2, "Use tags of 2 characters or more").max(100, "Use tags of 100 characters or fewer"))
      .refine((tags) => youtubeTagsLength(tags) <= 500, "Tags add up to more than YouTube's 500 characters"),
    /** Shown as a label on both platforms. */
    madeWithAi: answer("Say whether the video was made or changed with AI"),
    /** The channels it goes to, each with its platform's settings. */
    targets: z
      .array(targetSchema)
      .min(1, "Choose at least one channel")
      .refine((targets) => new Set(targets.map(({ channelId }) => channelId)).size === targets.length, "Choose each channel once"),
  })
  .superRefine((post, context) => {
    for (const target of post.targets) {
      const problem = target.platform === "instagram" && captionProblem(captionOf(post, target.settings));
      if (problem) context.addIssue({ code: "custom", message: problem, path: ["targets"] });
    }
  });

export type PostInput = z.infer<typeof postSchema>;
export type YoutubeSettings = z.infer<typeof youtubeSettingsSchema>;
export type InstagramSettings = z.infer<typeof instagramSettingsSchema>;
export type Target = z.infer<typeof targetSchema>;

export type Post = PostInput & { id: string; createdAt: string };

/** A post with what is known about its video, for editing it. */
export type PostWithVideo = Post & { video: Media };

/** The caption that goes to an Instagram channel. */
export const captionOf = ({ description, tags }: Pick<PostInput, "description" | "tags">, settings: InstagramSettings) =>
  settings.caption || defaultCaption(description, tags);
