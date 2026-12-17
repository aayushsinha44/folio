import { afterAll, beforeAll, expect, test } from "vitest";
import { createClient } from "./client";
import { upload } from "./upload";

let client: Awaited<ReturnType<typeof createClient>>;
beforeAll(async () => void (client = await createClient()));
afterAll(() => client.dispose());

const youtube = { privacy: "public", categoryId: "22", madeForKids: false, notifySubscribers: true };
const instagram = { caption: "", shareToFeed: true };
const details = { title: "Morning routine", description: "In 30 seconds", tags: ["morning", "daily vlog"], madeWithAi: false };

test("a post goes to the platforms chosen, each with its own settings", async () => {
  const asha = await client.signUp("Asha");
  const post = { ...details, videoId: await upload(asha, "video"), thumbnailId: await upload(asha, "image"), youtube, instagram };

  const created = await asha("/api/posts", { body: post });
  expect(created.status).toBe(201);
  const { id } = await created.json<{ id: string }>();

  expect(await (await asha(`/api/posts/${id}`)).json()).toMatchObject({ id, ...post });
  expect(await (await asha("/api/posts")).json()).toMatchObject([{ id, title: "Morning routine" }]);
});

test("a post needs a platform, and answers about AI and, for YouTube, kids", async () => {
  const ravi = await client.signUp("Ravi");
  const post = { ...details, videoId: await upload(ravi, "video"), thumbnailId: null, youtube, instagram: null };

  const noPlatform = await ravi("/api/posts", { body: { ...post, youtube: null } });
  const noAi = await ravi("/api/posts", { body: { ...post, madeWithAi: undefined } });
  const noKids = await ravi("/api/posts", { body: { ...post, youtube: { ...youtube, madeForKids: undefined } } });

  expect(await noPlatform.json()).toEqual({ message: "Choose at least one platform" });
  expect(await noAi.json()).toEqual({ message: "Say whether the video was made or changed with AI" });
  expect(await noKids.json()).toEqual({ message: "Say whether the video is made for kids" });
});

test("a caption over Instagram's limits is refused, even when it comes from the tags", async () => {
  const meera = await client.signUp("Meera");
  const tags = Array.from({ length: 31 }, (_, i) => `tag${i}`);
  const post = { ...details, tags, videoId: await upload(meera, "video"), thumbnailId: null, youtube: null, instagram };

  const response = await meera("/api/posts", { body: post });
  expect(await response.json()).toEqual({ message: "Instagram captions can have 30 hashtags at most." });
});

test("someone else's video cannot be used, and their posts cannot be seen", async () => {
  const kiran = await client.signUp("Kiran");
  const dev = await client.signUp("Dev");
  const videoId = await upload(kiran, "video");
  const post = { ...details, videoId, thumbnailId: null, youtube, instagram: null };

  expect((await dev("/api/posts", { body: post })).status).toBe(400);
  const { id } = await (await kiran("/api/posts", { body: post })).json<{ id: string }>();
  expect((await dev(`/api/posts/${id}`)).status).toBe(404);
  expect((await dev(`/api/posts/${id}`, { method: "DELETE" })).status).toBe(404);
});

test("changing the video throws the old one away, and deleting the post removes its files", async () => {
  const lena = await client.signUp("Lena");
  const first = await upload(lena, "video");
  const post = { ...details, videoId: first, thumbnailId: null, youtube, instagram: null };
  const { id } = await (await lena("/api/posts", { body: post })).json<{ id: string }>();

  expect((await lena(`/api/media/${first}`, { method: "DELETE" })).status).toBe(409);

  const second = await upload(lena, "video");
  expect((await lena(`/api/posts/${id}`, { method: "PUT", body: { ...post, videoId: second, instagram } })).status).toBe(200);
  expect((await lena(`/api/media/${first}/file`)).status).toBe(404);
  expect(await (await lena(`/api/posts/${id}`)).json()).toMatchObject({ videoId: second, instagram });

  expect((await lena(`/api/posts/${id}`, { method: "DELETE" })).status).toBe(204);
  expect((await lena(`/api/media/${second}/file`)).status).toBe(404);
  expect((await lena(`/api/posts/${id}`)).status).toBe(404);
});
