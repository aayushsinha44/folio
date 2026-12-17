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
    youtube: youtubeSettingsSchema.nullable(),
    instagram: instagramSettingsSchema.nullable(),
  })
  .refine((post) => post.youtube || post.instagram, { message: "Choose at least one platform", path: ["platforms"] })
  .superRefine((post, context) => {
    const problem = post.instagram && captionProblem(captionOf(post));
    if (problem) context.addIssue({ code: "custom", message: problem, path: ["instagram", "caption"] });
  });

export type PostInput = z.infer<typeof postSchema>;
export type YoutubeSettings = z.infer<typeof youtubeSettingsSchema>;
export type InstagramSettings = z.infer<typeof instagramSettingsSchema>;

export type Post = PostInput & { id: string; createdAt: string };

/** A post with what is known about its video, for editing it. */
export type PostWithVideo = Post & { video: Media };

/** The caption that goes to Instagram. */
export const captionOf = ({ instagram, description, tags }: Pick<PostInput, "instagram" | "description" | "tags">) =>
  instagram?.caption || defaultCaption(description, tags);
