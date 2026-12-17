import { withShortsTag } from "@cadence/shared";
import type { MediaStore } from "../../application/ports/media-store";
import { PublishError, type PublishJob, type Publisher } from "../../application/ports/publisher";
import { answerOf, platformError } from "./platform-error";

const UPLOAD = "https://www.googleapis.com/upload/youtube/v3";

/**
 * Uploads to YouTube in one go: a resumable upload is started with the details, and the video is
 * streamed to it from storage, never held in memory. The thumbnail is set after, and a failure there
 * does not undo the post.
 */
export class YoutubePublisher implements Publisher {
  constructor(private store: MediaStore) {}

  async start({ post, target, accessToken, video, thumbnail }: PublishJob) {
    if (target.platform !== "youtube") throw new Error("Not a YouTube target");
    const { settings } = target;
    const file = await this.store.open(video.key);
    if (!file) throw new PublishError("failed", "The video is no longer in storage. Upload it again.");

    const metadata = {
      snippet: {
        title: post.title,
        description: settings.short ? withShortsTag(post.title, post.description) : post.description,
        tags: post.tags,
        categoryId: settings.categoryId,
      },
      status: {
        privacyStatus: settings.privacy,
        selfDeclaredMadeForKids: settings.madeForKids,
        containsSyntheticMedia: post.madeWithAi,
      },
    };
    const params = new URLSearchParams({ uploadType: "resumable", part: "snippet,status", notifySubscribers: String(settings.notifySubscribers) });
    const started = await fetch(`${UPLOAD}/videos?${params}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json; charset=UTF-8",
        "X-Upload-Content-Type": video.contentType,
        "X-Upload-Content-Length": String(file.size),
      },
      body: JSON.stringify(metadata),
    });
    if (!started.ok) throw await platformError(started, "YouTube");
    const location = started.headers.get("location");
    if (!location) throw new PublishError("retry", "YouTube did not start the upload. Cadence tries again.");

    const uploaded = await answerOf<{ id: string }>(
      await fetch(location, {
        method: "PUT",
        headers: { "Content-Type": video.contentType, "Content-Length": String(file.size) },
        body: file.body,
      }),
      "YouTube",
    );

    if (thumbnail) await this.setThumbnail(uploaded.id, thumbnail.key, accessToken);
    const url = settings.short ? `https://youtube.com/shorts/${uploaded.id}` : `https://www.youtube.com/watch?v=${uploaded.id}`;
    return { status: "published" as const, externalId: uploaded.id, url };
  }

  /** YouTube is done in one run, so there is nothing to check. */
  async check(): Promise<never> {
    throw new PublishError("failed", "YouTube posts do not wait for processing.");
  }

  /** Best effort: YouTube only takes custom thumbnails from a verified channel. */
  private async setThumbnail(videoId: string, key: string, accessToken: string) {
    const image = await this.store.open(key);
    if (!image) return;
    const response = await fetch(`${UPLOAD}/thumbnails/set?videoId=${videoId}&uploadType=media`, {
      method: "POST",
      headers: { Authorization: `Bearer ${accessToken}`, "Content-Type": "image/jpeg", "Content-Length": String(image.size) },
      body: image.body,
    });
    if (!response.ok) console.error("YouTube thumbnail", videoId, response.status, await response.text());
  }
}
