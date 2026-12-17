import { afterAll, afterEach, beforeAll, expect, test, vi } from "vitest";
import { createContainer } from "../src/container";
import { createClient } from "./client";
import { fakePlatform, instagramAnswers, link, linkBoth, youtubeAnswers } from "./link";
import { upload } from "./upload";

let client: Awaited<ReturnType<typeof createClient>>;
beforeAll(async () => void (client = await createClient()));
afterEach(() => vi.unstubAllGlobals());
afterAll(() => client.dispose());

const youtube = { privacy: "unlisted", categoryId: "22", madeForKids: false, notifySubscribers: false };
const instagram = { caption: "", shareToFeed: true };
const details = { title: "Morning routine", description: "In 30 seconds", tags: ["morning"], madeWithAi: true };

const container = () => createContainer(client.env, "http://localhost", { instagramPollMs: 0 });
const runScheduler = async (now = new Date()) => (await container()).publishDue.run(now);

type Call = { url: string; method: string; body: string };

/** YouTube and Instagram as they answer a post that works, with every call kept. */
function platformsThatWork(instagramStatus: () => string = () => "FINISHED") {
  const calls: Call[] = [];
  const keep = (url: string, init?: RequestInit) => void calls.push({ url, method: init?.method ?? "GET", body: typeof init?.body === "string" ? init.body : String(init?.body ?? "") });
  fakePlatform({
    "https://www.googleapis.com/upload/youtube/v3/videos": (url, init) => {
      keep(url, init);
      return new Response(null, { headers: { location: "https://upload.youtube.example/session-1" } });
    },
    "https://upload.youtube.example/session-1": (url, init) => (keep(url, init), Response.json({ id: "yt-video-1" })),
    "https://www.googleapis.com/upload/youtube/v3/thumbnails/set": (url, init) => (keep(url, init), Response.json({})),
    "https://graph.facebook.com/v27.0/17841400000/media_publish": (url, init) => (keep(url, init), Response.json({ id: "ig-media-1" })),
    "https://graph.facebook.com/v27.0/17841400000/media": (url, init) => (keep(url, init), Response.json({ id: "container-1" })),
    "https://graph.facebook.com/v27.0/container-1": (url, init) => (keep(url, init), Response.json({ status_code: instagramStatus() })),
    "https://graph.facebook.com/v27.0/ig-media-1": () => Response.json({ permalink: "https://www.instagram.com/reel/abc/" }),
  });
  return calls;
}

async function postWithBoth(name: string, when: object = { type: "now" }) {
  const as = await client.signUp(name);
  const channels = await linkBoth(as);
  const videoId = await upload(as, "video");
  const thumbnailId = await upload(as, "image");
  const targets = [
    { channelId: channels.youtube, platform: "youtube", settings: youtube },
    { channelId: channels.instagram, platform: "instagram", settings: instagram },
  ];
  const response = await as("/api/posts", { body: { ...details, when, videoId, thumbnailId, targets } });
  const { id } = await response.clone().json<{ id: string }>();
  return { as, id, videoId, thumbnailId, channels, response };
}

const statusesOf = async (as: Awaited<ReturnType<typeof postWithBoth>>["as"], id: string) =>
  (await (await as(`/api/posts/${id}`)).json<{ targets: { platform: string; status: string; url: string | null; error: string | null }[] }>()).targets;

test("posting now sends it to YouTube and Instagram with every setting, then deletes the video", async () => {
  const { as, id, videoId, thumbnailId } = await postWithBoth("Asha");
  expect((await statusesOf(as, id)).map(({ status }) => status)).toEqual(["scheduled", "scheduled"]);

  const calls = platformsThatWork();
  await runScheduler();

  expect(await statusesOf(as, id)).toEqual(
    expect.arrayContaining([
      expect.objectContaining({ platform: "youtube", status: "published", url: "https://youtube.com/shorts/yt-video-1" }),
      expect.objectContaining({ platform: "instagram", status: "published", url: "https://www.instagram.com/reel/abc/" }),
    ]),
  );

  const started = calls.find(({ url }) => url.includes("/upload/youtube/v3/videos"))!;
  expect(started.url).toContain("notifySubscribers=false");
  expect(JSON.parse(started.body)).toEqual({
    snippet: { title: "Morning routine", description: "In 30 seconds", tags: ["morning"], categoryId: "22" },
    status: { privacyStatus: "unlisted", selfDeclaredMadeForKids: false, containsSyntheticMedia: true },
  });
  expect(calls.some(({ url }) => url.includes("thumbnails/set?videoId=yt-video-1"))).toBe(true);

  const reel = new URLSearchParams(calls.find(({ url }) => url.endsWith("/17841400000/media"))!.body);
  expect(reel.get("media_type")).toBe("REELS");
  expect(reel.get("caption")).toBe("In 30 seconds\n\n#morning");
  expect(reel.get("is_ai_generated")).toBe("true");
  expect(reel.get("share_to_feed")).toBe("true");
  expect(reel.get("video_url")).toContain(`/api/public/media/${videoId}?expires=`);
  expect(reel.get("cover_url")).toContain(`/api/public/media/${thumbnailId}?expires=`);

  // Storage costs money: the video goes once the post is everywhere, and the thumbnail stays.
  expect((await as(`/api/media/${videoId}/file`)).status).toBe(404);
  expect((await as(`/api/media/${thumbnailId}/file`)).status).toBe(200);
  expect(await (await as(`/api/posts/${id}`)).json()).toMatchObject({ video: null });
});

test("a published post can no longer change", async () => {
  const { as, id, videoId, thumbnailId, channels } = await postWithBoth("Ravi");
  platformsThatWork();
  await runScheduler();

  const targets = [{ channelId: channels.youtube, platform: "youtube", settings: youtube }];
  const edit = await as(`/api/posts/${id}`, { method: "PUT", body: { ...details, when: { type: "now" }, videoId, thumbnailId, targets } });
  expect(edit.status).toBe(409);
});

test("a scheduled post waits for its time", async () => {
  const at = new Date(Date.now() + 60 * 60 * 1000);
  at.setUTCMinutes(Math.ceil(at.getUTCMinutes() / 5) * 5 % 60, 0, 0);
  const { as, id } = await postWithBoth("Meera", { type: "schedule", at: at.toISOString() });

  platformsThatWork();
  await runScheduler(new Date(at.getTime() - 5 * 60 * 1000));
  expect((await statusesOf(as, id)).map(({ status }) => status)).toEqual(["scheduled", "scheduled"]);

  await runScheduler(at);
  expect((await statusesOf(as, id)).map(({ status }) => status)).toEqual(["published", "published"]);
});

test("a time in the past, or between 5-minute steps, is refused", async () => {
  const past = await postWithBoth("Kiran", { type: "schedule", at: new Date(Date.now() - 60_000).toISOString() });
  const odd = new Date(Date.now() + 60 * 60 * 1000);
  odd.setUTCMinutes(7, 0, 0);
  const between = await postWithBoth("Dev", { type: "schedule", at: odd.toISOString() });

  expect(await past.response.json()).toEqual({ message: "Choose a time in the future, or Post now." });
  expect(await between.response.json()).toEqual({ message: "Choose a time in steps of 5 minutes." });
});

test("an Instagram video still processing is published on a later run", async () => {
  const { as, id } = await postWithBoth("Lena");
  let ready = false;
  platformsThatWork(() => (ready ? "FINISHED" : "IN_PROGRESS"));

  await runScheduler();
  expect((await statusesOf(as, id)).find(({ platform }) => platform === "instagram")).toMatchObject({ status: "processing" });

  ready = true;
  await runScheduler();
  expect((await statusesOf(as, id)).find(({ platform }) => platform === "instagram")).toMatchObject({ status: "published" });
});

test("a platform that is down is tried again, then the post fails with the reason, and keeps its video", async () => {
  const { as, id, videoId } = await postWithBoth("Omar");
  platformsThatWork();
  fakePlatform({ "https://www.googleapis.com/upload/youtube/v3/videos": () => new Response("Backend Error", { status: 503 }) });

  await runScheduler();
  expect((await statusesOf(as, id)).find(({ platform }) => platform === "youtube")).toMatchObject({ status: "scheduled" });
  await runScheduler();
  await runScheduler();

  const youtubeTarget = (await statusesOf(as, id)).find(({ platform }) => platform === "youtube");
  expect(youtubeTarget).toMatchObject({ status: "failed" });
  expect(youtubeTarget!.error).toContain("YouTube did not answer");
  expect((await as(`/api/media/${videoId}/file`)).status).toBe(200);
});

test("an expired YouTube token is renewed before posting", async () => {
  const { as, id } = await postWithBoth("Nia");
  await client.db.prepare("UPDATE channels SET token_expires_at = 0 WHERE platform = 'youtube'").run();
  let renewed = false;
  platformsThatWork();
  const real = globalThis.fetch;
  vi.stubGlobal("fetch", (input: RequestInfo | URL, init?: RequestInit) => {
    if (String(input) === "https://oauth2.googleapis.com/token") {
      renewed = true;
      return Promise.resolve(Response.json({ access_token: "fresh", expires_in: 3600, scope: "" }));
    }
    return real(input, init);
  });

  await runScheduler();
  expect(renewed).toBe(true);
  expect((await statusesOf(as, id)).find(({ platform }) => platform === "youtube")).toMatchObject({ status: "published" });
});

test("revoked access fails the post, marks the channel, and tells its owner once", async () => {
  const { as, id } = await postWithBoth("Sam");
  await client.db.prepare("UPDATE channels SET token_expires_at = 0 WHERE platform = 'youtube'").run();
  client.sent.length = 0;
  platformsThatWork();
  const real = globalThis.fetch;
  vi.stubGlobal("fetch", (input: RequestInfo | URL, init?: RequestInit) =>
    String(input) === "https://oauth2.googleapis.com/token"
      ? Promise.resolve(Response.json({ error: "invalid_grant" }, { status: 400 }))
      : real(input, init),
  );

  await runScheduler();
  const target = (await statusesOf(as, id)).find(({ platform }) => platform === "youtube");
  expect(target).toMatchObject({ status: "failed" });
  expect(target!.error).toContain("Link it again on the Channels page");
  expect(await (await as("/api/channels")).json()).toContainEqual(expect.objectContaining({ platform: "youtube", status: "revoked" }));
  expect(client.sent.filter(({ subject }) => subject.startsWith("Link Asha Cooks again"))).toHaveLength(1);

  // Linking again makes it work again.
  await link(as, "youtube", youtubeAnswers());
  expect(await (await as("/api/channels")).json()).toContainEqual(expect.objectContaining({ platform: "youtube", status: "linked" }));
});

test("the daily check marks a channel whose access was removed", async () => {
  const tara = await client.signUp("Tara");
  await link(tara, "instagram", instagramAnswers());
  const real = globalThis.fetch;
  vi.stubGlobal("fetch", (input: RequestInfo | URL, init?: RequestInit) =>
    String(input).startsWith("https://graph.facebook.com/v27.0/me/assigned_instagram_accounts")
      ? Promise.resolve(Response.json({ error: { message: "Session has expired", code: 190 } }, { status: 400 }))
      : real(input, init),
  );

  await (await container()).checkChannels.execute();
  expect(await (await tara("/api/channels")).json()).toMatchObject([{ status: "revoked" }]);
});

test("a video's public link works only signed and in time", async () => {
  const uma = await client.signUp("Uma");
  const videoId = await upload(uma, "video", new Uint8Array([7, 7, 7]));
  const { mediaLinks } = await container();
  const signed = new URL(await mediaLinks.sign(videoId));

  const ok = await client.request(`${signed.pathname}${signed.search}`);
  expect(new Uint8Array(await ok.arrayBuffer())).toEqual(new Uint8Array([7, 7, 7]));

  signed.searchParams.set("signature", "forged");
  expect((await client.request(`${signed.pathname}${signed.search}`)).status).toBe(404);
  signed.searchParams.set("expires", "1");
  expect((await client.request(`${signed.pathname}${signed.search}`)).status).toBe(404);
});

test("a run that stopped half-way fails the post rather than posting twice", async () => {
  const { as, id } = await postWithBoth("Vik");
  await client.db.prepare("UPDATE post_targets SET status = 'posting', started_at = ? WHERE post_id = ?").bind(Date.now() - 30 * 60 * 1000, id).run();

  platformsThatWork();
  await runScheduler();
  expect((await statusesOf(as, id)).map(({ status }) => status)).toEqual(["failed", "failed"]);
});

test("trying again sends only the failed channels, and the video goes once all are out", async () => {
  const { as, id, videoId } = await postWithBoth("Wes");
  platformsThatWork();
  fakePlatform({ "https://www.googleapis.com/upload/youtube/v3/videos": () => Response.json({ error: { message: "Bad video" } }, { status: 400 }) });
  await runScheduler();
  expect((await statusesOf(as, id)).map(({ platform, status }) => [platform, status])).toEqual([["youtube", "failed"], ["instagram", "published"]]);
  expect((await as(`/api/media/${videoId}/file`)).status).toBe(200);

  expect((await as(`/api/posts/${id}/retry`, { body: {} })).status).toBe(204);
  expect((await statusesOf(as, id)).map(({ status }) => status)).toEqual(["scheduled", "published"]);

  vi.unstubAllGlobals();
  platformsThatWork();
  await runScheduler();
  expect((await statusesOf(as, id)).map(({ status }) => status)).toEqual(["published", "published"]);
  expect((await as(`/api/media/${videoId}/file`)).status).toBe(404);
});
