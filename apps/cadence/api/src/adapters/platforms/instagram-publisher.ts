import { captionOf } from "@cadence/shared";
import type { MediaLinks } from "../../application/ports/media-links";
import { PublishError, type PublishJob, type Publisher } from "../../application/ports/publisher";
import { answerOf } from "./platform-error";

const GRAPH = "https://graph.facebook.com/v27.0";

type Options = { pollMs?: number; polls?: number };

/**
 * Posts a Reel in two steps: Instagram downloads the video from a signed link into a container and
 * processes it, then the container is published. It waits for processing within the run, which
 * usually takes a few minutes, and leaves a slower one for the next run.
 */
export class InstagramPublisher implements Publisher {
  private pollMs: number;
  private polls: number;

  constructor(
    private links: MediaLinks,
    { pollMs = 15_000, polls = 12 }: Options = {},
  ) {
    this.pollMs = pollMs;
    this.polls = polls;
  }

  async start(job: PublishJob) {
    const { post, target, account, accessToken, video, thumbnail } = job;
    if (target.platform !== "instagram") throw new Error("Not an Instagram target");

    const body = new URLSearchParams({
      media_type: "REELS",
      video_url: await this.links.sign(video.id),
      caption: captionOf(post, target.settings),
      share_to_feed: String(target.settings.shareToFeed),
      is_ai_generated: String(post.madeWithAi),
      access_token: accessToken,
    });
    if (thumbnail) body.set("cover_url", await this.links.sign(thumbnail.id));

    const container = await answerOf<{ id: string }>(await fetch(`${GRAPH}/${account}/media`, { method: "POST", body }), "Instagram");
    return this.publishWhenReady(job, container.id, this.polls);
  }

  async check(job: PublishJob) {
    if (!job.target.containerId) throw new PublishError("failed", "Instagram lost track of this post. Post it again.");
    return this.publishWhenReady(job, job.target.containerId, 1);
  }

  private async publishWhenReady({ account, accessToken }: PublishJob, containerId: string, polls: number) {
    for (let poll = 0; poll < polls; poll++) {
      const params = new URLSearchParams({ fields: "status_code,status", access_token: accessToken });
      const { status_code, status } = await answerOf<{ status_code: string; status?: string }>(
        await fetch(`${GRAPH}/${containerId}?${params}`),
        "Instagram",
      );

      if (status_code === "FINISHED") {
        const body = new URLSearchParams({ creation_id: containerId, access_token: accessToken });
        const published = await answerOf<{ id: string }>(await fetch(`${GRAPH}/${account}/media_publish`, { method: "POST", body }), "Instagram");
        const fields = new URLSearchParams({ fields: "permalink", access_token: accessToken });
        const { permalink } = await answerOf<{ permalink: string }>(await fetch(`${GRAPH}/${published.id}?${fields}`), "Instagram");
        return { status: "published" as const, externalId: published.id, url: permalink };
      }
      if (status_code === "ERROR" || status_code === "EXPIRED") {
        throw new PublishError("failed", `Instagram could not process the video: ${status ?? status_code}.`);
      }
      if (poll < polls - 1) await new Promise((resolve) => setTimeout(resolve, this.pollMs));
    }
    return { status: "processing" as const, containerId };
  }
}
