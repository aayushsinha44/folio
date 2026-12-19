import { afterAll, afterEach, beforeAll, beforeEach, expect, test, vi } from "vitest";
import { createContainer } from "../src/container";
import { createClient } from "./client";
import { fakePlatform, instagramAnswers, link, linkBoth, youtubeAnswers } from "./link";
import { upload } from "./upload";

let client: Awaited<ReturnType<typeof createClient>>;
/** Built once: building it for every delivery made tests slow on CI. */
let app: Awaited<ReturnType<typeof createContainer>>;
/** One user and their two channels, for every post here: signing up and linking for each test made them slow on CI. */
let as: Awaited<ReturnType<typeof client.signUp>>;
let channels: Awaited<ReturnType<typeof linkBoth>>;
beforeAll(async () => {
  client = await createClient();
  app = await createContainer(client.env, "http://localhost");
  as = await client.signUp("Asha");
  channels = await linkBoth(as);
});
beforeEach(() => void client.queued.splice(0));
afterEach(() => vi.unstubAllGlobals());
afterAll(() => client.dispose());

const youtube = { privacy: "unlisted", categoryId: "22", madeForKids: false, notifySubscribers: false, short: true };
const instagram = { caption: "", shareToFeed: true };
const details = { title: "Morning routine", description: "In 30 seconds", tags: ["morning"], madeWithAi: true };
const MINUTE = 60 * 1000;

/** Delivers, as Cloudflare would, the queued messages that are due at `now`, and any they send that are due too. */
async function deliver(now = new Date()) {
  for (;;) {
    const due = client.queued.filter(({ deliverAt }) => deliverAt <= now.getTime());
    if (due.length === 0) return;
    client.queued.splice(0, client.queued.length, ...client.queued.filter((message) => !due.includes(message)));
    for (const { body } of due) await app.publishTarget.handle(body, now);
  }
}

/** Lets time pass from message to message, delivering each when it comes due, until the queue is empty. */
async function settle(from = new Date()) {
  let now = from;
  for (let delivery = 0; delivery < 50 && client.queued.length > 0; delivery++) {
    const next = Math.min(...client.queued.map(({ deliverAt }) => deliverAt));
    now = new Date(Math.max(now.getTime(), next) + 1000);
    await deliver(now);
  }
}

const runCron = (now = new Date()) => app.enqueueDue.run(now);

type Call = { url: string; method: string; body: string };

/** YouTube and Instagram as they answer a post that works, with every call kept. */
function platformsThatWork(instagramStatus: () => string = () => "FINISHED") {
  const calls: Call[] = [];
  const keep = (url: string, init?: RequestInit) =>
    void calls.push({ url, method: init?.method ?? "GET", body: typeof init?.body === "string" ? init.body : String(init?.body ?? "") });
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

async function postWithBoth(when: object = { type: "now" }) {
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

type Targets = { platform: string; status: string; url: string | null; error: string | null }[];
const statusesOf = async (id: string) => (await (await as(`/api/posts/${id}`)).json<{ targets: Targets }>()).targets;
const statusOf = async (id: string, platform: string) => (await statusesOf(id)).find((target) => target.platform === platform)!;

test("posting now goes out at once, with every setting, then deletes the video", async () => {
  const { id, videoId, thumbnailId } = await postWithBoth();
  expect(client.queued.map(({ body, deliverAt }) => [body.kind, deliverAt <= Date.now()])).toEqual([["publish", true], ["publish", true]]);

  const calls = platformsThatWork();
  await deliver();
  // YouTube is done in one go. Instagram processes the video, and is checked a minute later.
  expect(await statusOf(id, "youtube")).toMatchObject({ status: "published", url: "https://youtube.com/shorts/yt-video-1" });
  expect(await statusOf(id, "instagram")).toMatchObject({ status: "processing" });
  expect(client.queued).toEqual([{ body: expect.objectContaining({ kind: "check", checks: 1 }), deliverAt: expect.any(Number) }]);
  expect(client.queued[0]!.deliverAt - Date.now()).toBeGreaterThan(55 * 1000);

  await settle();
  expect(await statusOf(id, "instagram")).toMatchObject({ status: "published", url: "https://www.instagram.com/reel/abc/" });

  const started = calls.find(({ url }) => url.includes("/upload/youtube/v3/videos"))!;
  expect(started.url).toContain("notifySubscribers=false");
  expect(JSON.parse(started.body)).toEqual({
    snippet: { title: "Morning routine", description: "In 30 seconds\n\n#Shorts", tags: ["morning"], categoryId: "22" },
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

test("a second message for the same post posts it only once", async () => {
  const { id } = await postWithBoth();
  client.queued.push(...client.queued.map((message) => ({ ...message })));
  const calls = platformsThatWork();

  await settle();
  expect(calls.filter(({ url }) => url.includes("/upload/youtube/v3/videos"))).toHaveLength(1);
  expect(calls.filter(({ url }) => url.endsWith("/17841400000/media"))).toHaveLength(1);
  expect((await statusesOf(id)).map(({ status }) => status)).toEqual(["published", "published"]);
});

test("a published post can no longer change", async () => {
  const { id, videoId, thumbnailId, channels } = await postWithBoth();
  platformsThatWork();
  await settle();

  const targets = [{ channelId: channels.youtube, platform: "youtube", settings: youtube }];
  const edit = await as(`/api/posts/${id}`, { method: "PUT", body: { ...details, when: { type: "now" }, videoId, thumbnailId, targets } });
  expect(edit.status).toBe(409);
});

test("a scheduled post is delivered at its time", async () => {
  const at = new Date(Date.now() + 60 * MINUTE);
  at.setUTCMinutes(Math.ceil(at.getUTCMinutes() / 5) * 5, 0, 0);
  const { id } = await postWithBoth({ type: "schedule", at: at.toISOString() });
  platformsThatWork();

  await deliver(new Date(at.getTime() - MINUTE));
  expect((await statusesOf(id)).map(({ status }) => status)).toEqual(["scheduled", "scheduled"]);

  await settle(at);
  expect((await statusesOf(id)).map(({ status }) => status)).toEqual(["published", "published"]);
});

test("a post more than 12 hours away is sent to the queue by the cron, once it is near", async () => {
  const at = new Date(Date.now() + 20 * 60 * MINUTE);
  at.setUTCMinutes(0, 0, 0);
  const { id } = await postWithBoth({ type: "schedule", at: at.toISOString() });
  expect(client.queued).toEqual([]);

  await runCron(new Date(at.getTime() - 60 * MINUTE));
  expect(client.queued).toEqual([]);
  await runCron(new Date(at.getTime() - 20 * MINUTE));
  expect(client.queued.map(({ body }) => body.kind)).toEqual(["publish", "publish"]);

  platformsThatWork();
  await settle(at);
  expect((await statusesOf(id)).map(({ status }) => status)).toEqual(["published", "published"]);
});

test("the cron sends again a due post whose message was lost", async () => {
  const { id } = await postWithBoth();
  client.queued.splice(0);

  await runCron();
  platformsThatWork();
  await settle();
  expect((await statusesOf(id)).map(({ status }) => status)).toEqual(["published", "published"]);
});

test("a time in the past, or between 5-minute steps, is refused", async () => {
  const past = await postWithBoth({ type: "schedule", at: new Date(Date.now() - MINUTE).toISOString() });
  const odd = new Date(Date.now() + 60 * MINUTE);
  odd.setUTCMinutes(7, 0, 0);
  const between = await postWithBoth({ type: "schedule", at: odd.toISOString() });

  expect(await past.response.json()).toEqual({ message: "Choose a time in the future, or Post now." });
  expect(await between.response.json()).toEqual({ message: "Choose a time in steps of 5 minutes." });
});

test("a platform that is down is tried again a minute later, then the post fails with the reason, and keeps its video", async () => {
  const { id, videoId } = await postWithBoth();
  platformsThatWork();
  fakePlatform({ "https://www.googleapis.com/upload/youtube/v3/videos": () => new Response("Backend Error", { status: 503 }) });

  await deliver();
  expect(await statusOf(id, "youtube")).toMatchObject({ status: "scheduled" });
  await settle();

  const target = await statusOf(id, "youtube");
  expect(target).toMatchObject({ status: "failed" });
  expect(target.error).toContain("YouTube did not answer");
  expect((await as(`/api/media/${videoId}/file`)).status).toBe(200);
});

test("an expired YouTube token is renewed before posting", async () => {
  const { id } = await postWithBoth();
  await client.db.prepare("UPDATE channels SET token_expires_at = 0 WHERE platform = 'youtube'").run();
  let renewed = false;
  platformsThatWork();
  fakePlatform({
    "https://oauth2.googleapis.com/token": () => {
      renewed = true;
      return Response.json({ access_token: "fresh", expires_in: 3600, scope: "" });
    },
  });

  await settle();
  expect(renewed).toBe(true);
  expect(await statusOf(id, "youtube")).toMatchObject({ status: "published" });
});

test("revoked access fails the post, marks the channel, and tells its owner once", async () => {
  const { id } = await postWithBoth();
  await client.db.prepare("UPDATE channels SET token_expires_at = 0 WHERE platform = 'youtube'").run();
  client.sent.length = 0;
  platformsThatWork();
  fakePlatform({ "https://oauth2.googleapis.com/token": () => Response.json({ error: "invalid_grant" }, { status: 400 }) });

  await settle();
  const target = await statusOf(id, "youtube");
  expect(target).toMatchObject({ status: "failed" });
  expect(target.error).toContain("Link it again on the Channels page");
  expect(await (await as("/api/channels")).json()).toContainEqual(expect.objectContaining({ platform: "youtube", status: "revoked" }));
  expect(client.sent.filter(({ subject }) => subject.startsWith("Link Asha Cooks again"))).toHaveLength(1);

  // Linking again makes it work again.
  await link(as, "youtube", youtubeAnswers());
  expect(await (await as("/api/channels")).json()).toContainEqual(expect.objectContaining({ platform: "youtube", status: "linked" }));
});

test("the daily check marks a channel whose access was removed", async () => {
  const tara = await client.signUp("Tara");
  await link(tara, "instagram", instagramAnswers());
  // Other tests' YouTube channels are checked too, and still work.
  fakePlatform({
    "https://graph.facebook.com/v27.0/me/assigned_instagram_accounts": () =>
      Response.json({ error: { message: "Session has expired", code: 190 } }, { status: 400 }),
    "https://oauth2.googleapis.com/token": { access_token: "fresh", expires_in: 3600, scope: "" },
  });

  await app.checkChannels.execute();
  expect(await (await tara("/api/channels")).json()).toMatchObject([{ status: "revoked" }]);
  // Every Instagram channel here has the same made-up token, so link the shared one again for the tests after.
  await link(as, "instagram", instagramAnswers());
});

test("a video's public link works only signed and in time", async () => {
  const uma = await client.signUp("Uma");
  const videoId = await upload(uma, "video", new Uint8Array([7, 7, 7]));
  const { mediaLinks } = app;
  const signed = new URL(await mediaLinks.sign(videoId));

  const ok = await client.request(`${signed.pathname}${signed.search}`);
  expect(new Uint8Array(await ok.arrayBuffer())).toEqual(new Uint8Array([7, 7, 7]));

  signed.searchParams.set("signature", "forged");
  expect((await client.request(`${signed.pathname}${signed.search}`)).status).toBe(404);
  signed.searchParams.set("expires", "1");
  expect((await client.request(`${signed.pathname}${signed.search}`)).status).toBe(404);
});

test("a post that stopped half-way is queued by the cron, and failed rather than posted twice", async () => {
  const { id } = await postWithBoth();
  client.queued.splice(0);
  await client.db.prepare("UPDATE post_targets SET status = 'posting', started_at = ? WHERE post_id = ?").bind(Date.now() - 30 * MINUTE, id).run();

  await runCron();
  // The cron only queues. Nothing changed yet.
  expect(client.queued.map(({ body }) => body.kind)).toEqual(["publish", "publish"]);
  expect((await statusesOf(id)).map(({ status }) => status)).toEqual(["posting", "posting"]);

  const calls = platformsThatWork();
  await deliver();
  expect(calls).toEqual([]);
  const targets = await statusesOf(id);
  expect(targets.map(({ status }) => status)).toEqual(["failed", "failed"]);
  expect(targets[0]!.error).toBe("Posting stopped half-way. Check the channel, then choose Try again.");
});

test("a message for a post that is posting right now does nothing", async () => {
  const { id } = await postWithBoth();
  await client.db.prepare("UPDATE post_targets SET status = 'posting', started_at = ? WHERE post_id = ?").bind(Date.now(), id).run();

  await deliver();
  expect((await statusesOf(id)).map(({ status }) => status)).toEqual(["posting", "posting"]);
});

test("trying again sends only the failed channels at once, and the video goes once all are out", async () => {
  const { id, videoId } = await postWithBoth();
  platformsThatWork();
  fakePlatform({ "https://www.googleapis.com/upload/youtube/v3/videos": () => Response.json({ error: { message: "Bad video" } }, { status: 400 }) });
  await settle();
  expect((await statusesOf(id)).map(({ platform, status }) => [platform, status])).toEqual([["youtube", "failed"], ["instagram", "published"]]);
  expect((await as(`/api/media/${videoId}/file`)).status).toBe(200);

  expect((await as(`/api/posts/${id}/retry`, { body: {} })).status).toBe(204);
  expect(client.queued.map(({ body }) => body.kind)).toEqual(["publish"]);

  vi.unstubAllGlobals();
  platformsThatWork();
  await settle();
  expect((await statusesOf(id)).map(({ status }) => status)).toEqual(["published", "published"]);
  expect((await as(`/api/media/${videoId}/file`)).status).toBe(404);
});

test("the board has every post still to go out, however old, and those posted since a time", async () => {
  const onBoard = async (since: number) => {
    const query = new URLSearchParams({ postedSince: new Date(since).toISOString() });
    return (await (await as(`/api/posts?${query}`)).json<{ posts: { id: string }[] }>()).posts.map(({ id }) => id);
  };
  const posted = await postWithBoth();
  platformsThatWork();
  await settle();
  const draft = await postWithBoth({ type: "draft" });
  const waiting = await postWithBoth();

  const recent = await onBoard(Date.now() - 60 * MINUTE);
  expect(recent).toEqual(expect.arrayContaining([posted.id, draft.id, waiting.id]));
  const later = await onBoard(Date.now() + 60 * MINUTE);
  expect(later).toEqual(expect.arrayContaining([draft.id, waiting.id]));
  expect(later).not.toContain(posted.id);
});

test("posts can be filtered by how far they got, one stage or several", async () => {
  const listed = async (stages: string) =>
    (await (await as(`/api/posts?${new URLSearchParams({ stages })}`)).json<{ posts: { id: string }[] }>()).posts.map(({ id }) => id);
  const posted = (await postWithBoth()).id;
  platformsThatWork();
  await settle();
  const draft = (await postWithBoth({ type: "draft" })).id;
  const waiting = (await postWithBoth()).id;
  const mine = async (stages: string) => (await listed(stages)).filter((id) => [posted, draft, waiting].includes(id)).sort();

  expect(await mine("draft")).toEqual([draft]);
  expect(await mine("scheduled")).toEqual([waiting]);
  expect(await mine("posted")).toEqual([posted]);
  expect(await mine("draft,posted")).toEqual([draft, posted].sort());
  expect((await as("/api/posts?stages=lost")).status).toBe(400);
});
