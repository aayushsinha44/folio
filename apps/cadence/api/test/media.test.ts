import { afterAll, beforeAll, expect, test } from "vitest";
import { createClient } from "./client";
import { upload } from "./upload";

let client: Awaited<ReturnType<typeof createClient>>;
beforeAll(async () => void (client = await createClient()));
afterAll(() => client.dispose());

test("a video is sent in parts, then can be played back in ranges", async () => {
  const asha = await client.signUp("Asha");
  const id = await upload(asha, "video", new Uint8Array([10, 20, 30, 40, 50]));

  const whole = await asha(`/api/media/${id}/file`);
  expect(new Uint8Array(await whole.arrayBuffer())).toEqual(new Uint8Array([10, 20, 30, 40, 50]));
  expect(whole.headers.get("content-type")).toBe("video/mp4");

  const part = await asha(`/api/media/${id}/file`, { headers: { Range: "bytes=1-2" } });
  expect(part.status).toBe(206);
  expect(part.headers.get("content-range")).toBe("bytes 1-2/5");
  expect(new Uint8Array(await part.arrayBuffer())).toEqual(new Uint8Array([20, 30]));
});

test("nobody else can see or add to someone's files", async () => {
  const ravi = await client.signUp("Ravi");
  const meera = await client.signUp("Meera");
  const id = await upload(ravi, "image");

  expect((await meera(`/api/media/${id}/file`)).status).toBe(404);
  expect((await meera(`/api/media/${id}`, { method: "DELETE" })).status).toBe(404);
});

test("a file that did not arrive whole is thrown away", async () => {
  const kiran = await client.signUp("Kiran");
  const started = await kiran("/api/media", { body: { kind: "image", contentType: "image/jpeg", size: 10 } });
  const { id } = await started.json<{ id: string }>();
  const part = await (await kiran(`/api/media/${id}/parts/1`, { method: "PUT", body: new Uint8Array([1, 2]) })).json();

  const finish = await kiran(`/api/media/${id}/finish`, { body: { parts: [part] } });
  expect(finish.status).toBe(400);
  expect((await kiran(`/api/media/${id}/file`)).status).toBe(404);
});

test("only videos and JPEG images up to their size limits can be uploaded", async () => {
  const dev = await client.signUp("Dev");
  const gif = await dev("/api/media", { body: { kind: "image", contentType: "image/gif", size: 10 } });
  const huge = await dev("/api/media", { body: { kind: "video", contentType: "video/mp4", size: 2 * 1024 ** 3 } });

  expect(gif.status).toBe(400);
  expect(huge.status).toBe(400);
});
