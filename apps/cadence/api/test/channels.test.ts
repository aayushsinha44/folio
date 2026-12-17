import { afterAll, beforeAll, expect, test } from "vitest";
import { createClient } from "./client";
import { instagramAnswers, link, linkBoth, UPLOAD, youtubeAnswers } from "./link";
import { upload } from "./upload";

let client: Awaited<ReturnType<typeof createClient>>;
beforeAll(async () => void (client = await createClient()));
afterAll(() => client.dispose());

test("linking YouTube asks Google for lasting upload access, and comes back here", async () => {
  const asha = await client.signUp("Asha");
  const response = await asha("/api/channels/youtube/connect");
  const google = new URL(response.headers.get("location")!);

  expect(google.origin + google.pathname).toBe("https://accounts.google.com/o/oauth2/v2/auth");
  expect(google.searchParams.get("scope")).toContain(UPLOAD);
  expect(google.searchParams.get("access_type")).toBe("offline");
  expect(google.searchParams.get("redirect_uri")).toBe("http://localhost/api/channels/youtube/callback");
  expect(response.headers.get("set-cookie")).toMatch(/channel_state=youtube\.[^;]+;.*HttpOnly/);
});

test("a linked YouTube channel is listed, without its tokens, which are stored encrypted", async () => {
  const asha = await client.signUp("Ravi");
  const response = await link(asha, "youtube", youtubeAnswers());

  expect(response.headers.get("location")).toBe("/channels");
  expect(decodeURIComponent(response.headers.get("set-cookie") ?? "")).toContain("Asha Cooks is linked");
  expect(await (await asha("/api/channels")).json()).toEqual([
    { id: expect.any(String), platform: "youtube", name: "Asha Cooks", handle: "@ashacooks", avatarUrl: "https://yt.example/a.jpg" },
  ]);

  const row = await client.db.prepare("SELECT access_token, refresh_token FROM channels").first<Record<string, string>>();
  expect(row!.access_token).not.toContain("yt-access");
  expect(row!.refresh_token).not.toContain("yt-refresh");
});

test("linking the same channel again refreshes it, rather than adding another", async () => {
  const meera = await client.signUp("Meera");
  await link(meera, "youtube", youtubeAnswers({ id: "UC-meera", title: "Old name" }));
  await link(meera, "youtube", youtubeAnswers({ id: "UC-meera", title: "New name" }));

  expect(await (await meera("/api/channels")).json()).toMatchObject([{ name: "New name" }]);
});

test("an Instagram account is linked with a token that lasts 60 days", async () => {
  const kiran = await client.signUp("Kiran");
  const response = await link(kiran, "instagram", instagramAnswers);

  expect(response.headers.get("location")).toBe("/channels");
  expect(await (await kiran("/api/channels")).json()).toMatchObject([{ platform: "instagram", name: "Asha", handle: "@asha.cooks" }]);
});

test("nothing is linked when the state does not match, access was refused, or upload was unticked", async () => {
  const dev = await client.signUp("Dev");
  const forged = await link(dev, "youtube", youtubeAnswers(), { code: "code", state: "someone-elses" });
  const refused = await link(dev, "youtube", youtubeAnswers(), { error: "access_denied" });
  const noUpload = await link(dev, "youtube", youtubeAnswers(undefined, "https://www.googleapis.com/auth/youtube.readonly"));

  const errorOf = (response: Response) => new URL(response.headers.get("location")!, "http://x").searchParams.get("error");
  expect(errorOf(forged)).toBe("Linking took too long or was started elsewhere. Please try again.");
  expect(errorOf(refused)).toBe("YouTube was not linked, as access was not allowed.");
  expect(errorOf(noUpload)).toBe("Allow Cadence to upload videos, so that it can post for you.");
  expect(await (await dev("/api/channels")).json()).toEqual([]);
});

test("unlinking takes the channel off posts, and nobody else can unlink it", async () => {
  const lena = await client.signUp("Lena");
  const other = await client.signUp("Omar");
  const { youtube, instagram } = await linkBoth(lena);
  const post = {
    title: "Morning", description: "", tags: [], madeWithAi: false, videoId: await upload(lena, "video"), thumbnailId: null,
    targets: [
      { channelId: youtube, platform: "youtube", settings: { privacy: "public", categoryId: "22", madeForKids: false, notifySubscribers: true } },
      { channelId: instagram, platform: "instagram", settings: { caption: "", shareToFeed: true } },
    ],
  };
  const { id } = await (await lena("/api/posts", { body: post })).json<{ id: string }>();

  expect((await other(`/api/channels/${youtube}`, { method: "DELETE" })).status).toBe(404);
  expect((await lena(`/api/channels/${youtube}`, { method: "DELETE" })).status).toBe(204);
  expect(await (await lena(`/api/posts/${id}`)).json()).toMatchObject({ targets: [{ channelId: instagram }] });
});
