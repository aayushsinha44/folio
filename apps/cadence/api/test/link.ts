import { vi } from "vitest";
import { cookiesFrom, type createClient } from "./client";

export type As = Awaited<ReturnType<Awaited<ReturnType<typeof createClient>>["signUp"]>>;

type Answers = Record<string, object | (() => Response)>;

/** Answers the platform's calls whose address starts with a key, as the platform would. */
function fakePlatform(answers: Answers) {
  const real = globalThis.fetch;
  vi.stubGlobal("fetch", async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input instanceof Request ? input.url : input);
    const answer = Object.entries(answers).find(([prefix]) => url.startsWith(prefix))?.[1];
    if (!answer) return real(input, init);
    return typeof answer === "function" ? answer() : Response.json(answer);
  });
}

/** Leaves for the platform, and comes back with a code, as the browser would. */
export async function link(as: As, platform: "youtube" | "instagram", answers: Answers, query?: Record<string, string>) {
  const start = await as(`/api/channels/${platform}/connect`);
  const state = new URL(start.headers.get("location")!).searchParams.get("state")!;
  fakePlatform(answers);
  try {
    const params = new URLSearchParams(query ?? { code: "code-from-platform", state });
    return await as(`/api/channels/${platform}/callback?${params}`, { cookie: cookiesFrom(start) });
  } finally {
    vi.unstubAllGlobals();
  }
}

export const UPLOAD = "https://www.googleapis.com/auth/youtube.upload";
const READ = "https://www.googleapis.com/auth/youtube.readonly";

export const youtubeAnswers = (channel = { id: "UC-asha", title: "Asha Cooks" }, scope = `${UPLOAD} ${READ}`): Answers => ({
  "https://oauth2.googleapis.com/token": { access_token: "yt-access", refresh_token: "yt-refresh", expires_in: 3600, scope },
  "https://www.googleapis.com/youtube/v3/channels": {
    items: [{ id: channel.id, snippet: { title: channel.title, customUrl: "@ashacooks", thumbnails: { default: { url: "https://yt.example/a.jpg" } } } }],
  },
});

export const instagramAnswers: Answers = {
  "https://api.instagram.com/oauth/access_token": { access_token: "ig-short", user_id: 17841400000 },
  "https://graph.instagram.com/access_token": { access_token: "ig-long", token_type: "bearer", expires_in: 5184000 },
  "https://graph.instagram.com/me": { user_id: "17841400000", username: "asha.cooks", name: "Asha" },
};

/** Links a YouTube channel and an Instagram account, and returns their ids. */
export async function linkBoth(as: As) {
  await link(as, "youtube", youtubeAnswers());
  await link(as, "instagram", instagramAnswers);
  const channels = await (await as("/api/channels")).json<{ id: string; platform: string }[]>();
  return {
    youtube: channels.find(({ platform }) => platform === "youtube")!.id,
    instagram: channels.find(({ platform }) => platform === "instagram")!.id,
  };
}
