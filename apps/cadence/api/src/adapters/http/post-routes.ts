import { postSchema } from "@cadence/shared";
import { AppError } from "@foundry/api";
import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import type { AppEnv } from "./app-env";

const validPost = zValidator("json", postSchema, (result) => {
  if (!result.success) throw new AppError("invalid", result.error.issues[0]?.message ?? "Check the post.");
});

export const postRoutes = new Hono<AppEnv>()
  .get("/", async (c) => c.json(await c.var.container.posts.list(c.var.user.id)))
  .post("/", validPost, async (c) =>
    c.json(await c.var.container.savePost.execute(c.var.user.id, undefined, c.req.valid("json")), 201),
  )
  .get("/:id", async (c) => {
    const post = await c.var.container.posts.find(c.var.user.id, c.req.param("id"));
    const file = post && (await c.var.container.media.find(c.var.user.id, post.videoId));
    if (!post || !file) throw new AppError("not_found", "This post no longer exists.");
    const { userId, key, uploadId, ...video } = file;
    return c.json({ ...post, video });
  })
  .put("/:id", validPost, async (c) =>
    c.json(await c.var.container.savePost.execute(c.var.user.id, c.req.param("id"), c.req.valid("json"))),
  )
  .delete("/:id", async (c) => {
    await c.var.container.deletePost.execute(c.var.user.id, c.req.param("id"));
    return c.body(null, 204);
  });
