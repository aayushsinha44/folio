import { type PostInput, type PostWithVideo, postQuerySchema, targetSchema, type When, whenSchema } from "@cadence/shared";
import { AppError } from "@foundry/api";
import type { McpUser } from "@foundry/mcp";
import type { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";
import { type Container, createContainer } from "../../container";

/** A tool's answer, as JSON an agent can read. A refusal the user could act on is an error result, not a crash. */
async function answer(run: () => Promise<unknown>) {
  try {
    const result = await run();
    return { content: [{ type: "text" as const, text: JSON.stringify(result ?? { ok: true }, null, 2) }] };
  } catch (error) {
    if (!(error instanceof AppError)) throw error;
    return { content: [{ type: "text" as const, text: error.message }], isError: true };
  }
}

/** When a post goes out now, kept as it is: a draft stays one, a future time stays, and one due goes now. */
function whenOf({ publishAt }: PostWithVideo): When {
  if (!publishAt) return { type: "draft" };
  return new Date(publishAt) > new Date() ? { type: "schedule", at: publishAt } : { type: "now" };
}

/** A saved post as what saving takes, so a change can start from it. */
const inputOf = (post: PostWithVideo): PostInput => ({
  videoId: post.videoId,
  thumbnailId: post.thumbnailId,
  title: post.title,
  description: post.description,
  tags: post.tags,
  madeWithAi: post.madeWithAi,
  when: whenOf(post),
  targets: post.targets.map(({ channelId, platform, settings }) => ({ channelId, platform, settings }) as PostInput["targets"][number]),
});

const id = z.object({ id: z.string().describe("The post's id, from list_posts.") });

const details = {
  title: z.string().describe("YouTube's title, up to 100 characters."),
  description: z.string().describe("YouTube's description, and Instagram's caption unless a channel has its own."),
  tags: z.array(z.string()).describe("YouTube's tags, and hashtags on Instagram."),
  madeWithAi: z.boolean().describe("Whether AI made or changed realistic people, places or events in it. Both platforms label it."),
  targets: z.array(targetSchema).describe("The channels it goes to, from list_channels, each with its platform's settings."),
};

const read = { readOnlyHint: true };

/** Saves a post and answers with it as it now is, so the agent sees its time and channels' status. */
async function save({ savePost, getPost }: Container, userId: string, id: string | undefined, input: PostInput) {
  const saved = await savePost.execute(userId, id, input);
  return getPost.execute(userId, saved.id);
}

/**
 * Cadence's tools for agents, acting as the user who allowed them in. They call the same use cases as
 * the app, so the same rules hold: only the user's own posts and channels, and no change once a post
 * has gone out.
 */
export function cadenceTools(server: McpServer, env: Env, { userId }: McpUser) {
  let made: Promise<Container> | undefined;
  const app = () => (made ??= createContainer(env, env.APP_URL));

  server.registerTool(
    "list_channels",
    { description: "The YouTube channels and Instagram accounts posts can go to, and whether each still works.", annotations: read },
    () => answer(async () => (await app()).channels.list(userId)),
  );

  server.registerTool(
    "list_posts",
    {
      description:
        "Posts, newest first, 30 a page (pass `after` as the last id for the next page), or every post going out between `from` and `to` (ISO times), as in the calendar. Each has its channels' status and live links.",
      inputSchema: postQuerySchema,
      annotations: read,
    },
    (query) => answer(async () => (await app()).listPosts.execute(userId, query)),
  );

  server.registerTool(
    "get_post",
    { description: "One post, with what it says, its channels' status and live links, and its video.", inputSchema: id, annotations: read },
    ({ id }) => answer(async () => (await app()).getPost.execute(userId, id)),
  );

  server.registerTool(
    "create_post",
    {
      description:
        "Makes a post from a video at a public https address, which Cadence downloads (MP4 or MOV, up to 1 GB). Give the video's length and size. A thumbnail, if any, must be a JPEG. `when` is a draft, now, or a time in 5-minute steps.",
      inputSchema: z.object({
        videoUrl: z.string().url(),
        video: z.object({
          durationSeconds: z.number().positive(),
          width: z.int().positive(),
          height: z.int().positive(),
        }),
        thumbnailUrl: z.string().url().optional(),
        ...details,
        when: whenSchema,
      }),
    },
    ({ videoUrl, video, thumbnailUrl, when, ...post }) =>
      answer(async () => {
        const container = await app();
        const { importMedia } = container;
        const info = { durationMs: Math.round(video.durationSeconds * 1000), width: video.width, height: video.height };
        const videoId = await importMedia.execute(userId, { url: videoUrl, kind: "video", video: info });
        const thumbnailId = thumbnailUrl ? await importMedia.execute(userId, { url: thumbnailUrl, kind: "image" }) : null;
        return save(container, userId, undefined, { ...post, videoId, thumbnailId, when });
      }),
  );

  server.registerTool(
    "update_post",
    {
      description: "Changes what a post says, or its channels and their settings, until it goes out. Anything left out stays.",
      inputSchema: id.extend(z.object(details).partial().shape),
      annotations: { idempotentHint: true },
    },
    ({ id, ...changes }) =>
      answer(async () => {
        const container = await app();
        return save(container, userId, id, { ...inputOf(await container.getPost.execute(userId, id)), ...changes });
      }),
  );

  server.registerTool(
    "reschedule_post",
    {
      description: "Moves a post to another time (in 5-minute steps), posts it now, or keeps it as a draft, until it goes out.",
      inputSchema: id.extend({ when: whenSchema }),
      annotations: { idempotentHint: true },
    },
    ({ id, when }) =>
      answer(async () => {
        const container = await app();
        return save(container, userId, id, { ...inputOf(await container.getPost.execute(userId, id)), when });
      }),
  );

  server.registerTool(
    "retry_post",
    { description: "Sends a post again, now, to the channels it failed on. The others stay as they are.", inputSchema: id },
    ({ id }) =>
      answer(async () => {
        const container = await app();
        await container.retryPost.execute(userId, id);
        return container.getPost.execute(userId, id);
      }),
  );

  server.registerTool(
    "delete_post",
    {
      description: "Deletes a post and its files from Cadence. A post already out stays on its platforms.",
      inputSchema: id,
      annotations: { destructiveHint: true },
    },
    ({ id }) => answer(async () => (await app()).deletePost.execute(userId, id)),
  );
}
