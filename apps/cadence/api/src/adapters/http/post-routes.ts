import { postQuerySchema, postSchema } from "@cadence/shared";
import { AppError } from "@foundry/api";
import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import type { AppEnv } from "./app-env";

const validPost = zValidator("json", postSchema, (result) => {
  if (!result.success) throw new AppError("invalid", result.error.issues[0]?.message ?? "Check the post.");
});

export const postRoutes = new Hono<AppEnv>()
  .get("/", zValidator("query", postQuerySchema), async (c) => c.json(await c.var.container.listPosts.execute(c.var.user.id, c.req.valid("query"))))
  .post("/", validPost, async (c) =>
    c.json(await c.var.container.savePost.execute(c.var.user.id, undefined, c.req.valid("json")), 201),
  )
  .get("/:id", async (c) => {
    const post = await c.var.container.posts.find(c.var.user.id, c.req.param("id"));
    if (!post) throw new AppError("not_found", "This post no longer exists.");
    // Null once the post is out on every channel, as the video is then deleted.
    const file = await c.var.container.media.find(c.var.user.id, post.videoId);
    const video = file ? (({ userId, key, uploadId, ...rest }) => rest)(file) : null;
    return c.json({ ...post, video });
  })
  .put("/:id", validPost, async (c) =>
    c.json(await c.var.container.savePost.execute(c.var.user.id, c.req.param("id"), c.req.valid("json"))),
  )
  .post("/:id/retry", async (c) => {
    await c.var.container.retryPost.execute(c.var.user.id, c.req.param("id"));
    return c.body(null, 204);
  })
  .delete("/:id", async (c) => {
    await c.var.container.deletePost.execute(c.var.user.id, c.req.param("id"));
    return c.body(null, 204);
  });
