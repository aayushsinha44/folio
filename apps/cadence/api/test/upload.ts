import { expect } from "vitest";
import type { createClient } from "./client";

type As = Awaited<ReturnType<Awaited<ReturnType<typeof createClient>>["signUp"]>>;

export const video = { durationMs: 30_000, width: 1080, height: 1920 };

/** Sends a file in one part, as the browser would, and returns its id. */
export async function upload(as: As, kind: "video" | "image", bytes = new Uint8Array([1, 2, 3, 4])) {
  const contentType = kind === "video" ? "video/mp4" : "image/jpeg";
  const started = await as("/api/media", { body: { kind, contentType, size: bytes.length } });
  expect(started.status).toBe(201);
  const { id } = await started.json<{ id: string }>();

  const part = await (await as(`/api/media/${id}/parts/1`, { method: "PUT", body: bytes })).json<object>();
  const finish = { parts: [part], ...(kind === "video" && { video }) };
  expect((await as(`/api/media/${id}/finish`, { body: finish })).status).toBe(204);
  return id;
}
