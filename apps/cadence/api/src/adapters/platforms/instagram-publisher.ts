import { captionOf } from "@cadence/shared";
import type { MediaLinks } from "../../application/ports/media-links";
import { PublishError, type PublishJob, type Publisher } from "../../application/ports/publisher";
import { answerOf } from "./platform-error";

const GRAPH = "https://graph.facebook.com/v27.0";

/**
 * Posts a Reel in two steps: Instagram downloads the video from a signed link into a container and
 * processes it, then the container is published. `start` creates the container, and each `check`, sent
 * through the queue about a minute apart, looks once and publishes it when Instagram is ready.
 */
export class InstagramPublisher implements Publisher {
  constructor(private links: MediaLinks) {}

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
    return { status: "processing" as const, containerId: container.id };
  }

  async check({ target, account, accessToken }: PublishJob) {
    const containerId = target.containerId;
    if (!containerId) throw new PublishError("failed", "Instagram lost track of this post. Try again.");

    const params = new URLSearchParams({ fields: "status_code,status", access_token: accessToken });
    const { status_code, status } = await answerOf<{ status_code: string; status?: string }>(
      await fetch(`${GRAPH}/${containerId}?${params}`),
      "Instagram",
    );
    if (status_code === "ERROR" || status_code === "EXPIRED") {
      throw new PublishError("failed", `Instagram could not process the video: ${status ?? status_code}.`);
    }
    if (status_code !== "FINISHED") return { status: "processing" as const, containerId };

    const body = new URLSearchParams({ creation_id: containerId, access_token: accessToken });
    const published = await answerOf<{ id: string }>(await fetch(`${GRAPH}/${account}/media_publish`, { method: "POST", body }), "Instagram");
    const fields = new URLSearchParams({ fields: "permalink", access_token: accessToken });
    const { permalink } = await answerOf<{ permalink: string }>(await fetch(`${GRAPH}/${published.id}?${fields}`), "Instagram");
    return { status: "published" as const, externalId: published.id, url: permalink };
  }
}
