import { Hono } from "hono";
import type { AppEnv } from "./app-env";

/** Reached without a session, by platforms that download a post's files, with a signed, short-lived link. */
export const publicRoutes = new Hono<AppEnv>().get("/media/:id", async (c) => {
  const id = c.req.param("id");
  const { expires = "", signature = "" } = c.req.query();
  const { mediaLinks, media, store } = c.var.container;

  const file = (await mediaLinks.verify(id, expires, signature)) ? await media.findById(id) : undefined;
  const response = file && !file.uploadId && (await store.serve(file.key, c.req.raw));
  return response || c.json({ message: "This link no longer works." }, 404);
});
