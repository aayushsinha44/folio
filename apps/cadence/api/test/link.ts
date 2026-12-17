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

const page = (id: string, username: string) => ({
  access_token: `page-token-${id}`,
  instagram_business_account: { id, username, name: username === "asha.cooks" ? "Asha" : undefined },
});

/** Facebook's answers: a short token, a 60-day one, then the Pages, each with its Instagram account if any. */
export const firstInstagram = page("17841400000", "asha.cooks");

export const instagramAnswers = (pages: object[] = [firstInstagram, { access_token: "page-without-instagram" }]): Answers => ({
  "https://graph.facebook.com/v27.0/oauth/access_token": () => Response.json({ access_token: "fb-token", expires_in: 3600 }),
  "https://graph.facebook.com/v27.0/me/accounts": { data: pages },
});

export const secondInstagram = page("17841400001", "asha.travels");

/** Links a YouTube channel and an Instagram account, and returns their ids. */
export async function linkBoth(as: As) {
  await link(as, "youtube", youtubeAnswers());
  await link(as, "instagram", instagramAnswers());
  const channels = await (await as("/api/channels")).json<{ id: string; platform: string }[]>();
  return {
    youtube: channels.find(({ platform }) => platform === "youtube")!.id,
    instagram: channels.find(({ platform }) => platform === "instagram")!.id,
  };
}
