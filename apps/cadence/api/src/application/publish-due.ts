import type { PlatformId } from "@cadence/shared";
import type { AccessTokens } from "./access-tokens";
import type { DeleteMedia } from "./delete-media";
import type { MediaRepository, StoredMedia } from "./ports/media-repository";
import { PublishError, type Publisher } from "./ports/publisher";
import type { DueTarget, TargetRepository } from "./ports/target-repository";

/** How many posts one run starts. A run may last 15 minutes, and a large upload takes a few. */
const STARTS_PER_RUN = 5;
/** A run that took a post this long ago and did not finish has stopped. */
const STUCK_AFTER_MS = 20 * 60 * 1000;
/** Tries for a post that failed in a way worth trying again, such as the platform being down. */
const MAX_ATTEMPTS = 3;

/**
 * The scheduler, every 30 minutes: publishes posts that Instagram has finished processing, then starts
 * the posts that are due. Each channel of a post goes on its own, so one can fail while another works.
 */
export class PublishDue {
  constructor(
    private targets: TargetRepository,
    private media: MediaRepository,
    private tokens: AccessTokens,
    private publishers: Record<PlatformId, Publisher>,
    private deleteMedia: DeleteMedia,
  ) {}

  async run(now = new Date()) {
    await this.targets.failStuck(
      new Date(now.getTime() - STUCK_AFTER_MS),
      "Posting stopped half-way. Check the channel, then edit the post and choose Post now to try again.",
    );
    for (const target of await this.targets.processing(10)) await this.step(target, "check");
    for (const target of await this.targets.claimDue(now, STARTS_PER_RUN)) await this.step(target, "start");
  }

  /**
   * Storage costs money, so a video is deleted once its post is on every channel. The thumbnail stays,
   * to show the post. A channel that failed keeps the video, to try again.
   */
  private async dropVideoOnceEverywhere(postId: string, video: StoredMedia) {
    if (await this.targets.allPublished(postId)) await this.deleteMedia.remove([video]);
  }

  private async step(target: DueTarget, step: "start" | "check") {
    try {
      const { channel, accessToken } = await this.tokens.for(target.channelId);
      const [video, thumbnail] = await Promise.all([
        this.media.findById(target.post.videoId),
        target.post.thumbnailId ? this.media.findById(target.post.thumbnailId) : undefined,
      ]);
      if (!video) throw new PublishError("failed", "The video is no longer in storage. Upload it again.");

      const job = { post: target.post, target, account: channel.externalId, accessToken, video, thumbnail: thumbnail ?? null };
      const progress = await this.publishers[target.platform][step](job);
      await this.targets.update(
        target.id,
        progress.status === "published"
          ? { status: "published", externalId: progress.externalId, url: progress.url, error: null }
          : { status: "processing", containerId: progress.containerId, error: null },
      );
      if (progress.status === "published") await this.dropVideoOnceEverywhere(target.postId, video);
    } catch (thrown) {
      if (!(thrown instanceof PublishError)) console.error("Posting", target.id, thrown);
      const failure = thrown instanceof PublishError ? thrown : new PublishError("retry", "Something went wrong while posting. Cadence tries again.");
      if (failure.kind === "revoked") await this.tokens.revoke(target.channelId);

      const attempts = target.attempts + 1;
      const again = failure.kind === "retry" && attempts < MAX_ATTEMPTS;
      await this.targets.update(target.id, {
        status: again ? (step === "check" ? "processing" : "scheduled") : "failed",
        attempts,
        error: failure.message,
      });
    }
  }
}
