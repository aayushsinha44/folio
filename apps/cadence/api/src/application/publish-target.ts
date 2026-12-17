import { type PlatformId, platforms } from "@cadence/shared";
import type { AccessTokens } from "./access-tokens";
import type { DeleteMedia } from "./delete-media";
import type { MediaRepository, StoredMedia } from "./ports/media-repository";
import type { PublishMessage, PublishQueue } from "./ports/publish-queue";
import { PublishError, type Publisher } from "./ports/publisher";
import type { DueTarget, TargetRepository } from "./ports/target-repository";

/** Instagram processes most videos in 1 to 5 minutes, and Meta asks to check about once a minute. */
const CHECK_EVERY_SECONDS = 60;
/** Checks before giving up on a video Instagram never finishes: about a quarter of an hour. */
const MAX_CHECKS = 15;
/** A post still posting this long after it was taken has stopped half-way, such as when the Worker crashed. */
export const STUCK_AFTER_MS = 20 * 60 * 1000;
/** Tries for a post that failed in a way worth trying again, such as the platform being down. */
const MAX_ATTEMPTS = 3;
const RETRY_AFTER_SECONDS = 60;

/**
 * Does one message from the queue: publishes a channel's post, or checks once on Instagram's processing.
 * A message for a post that was taken, changed or is not due yet does nothing, except for one that stopped
 * half-way, which fails rather than being posted again, as part of it may be out already. Every channel
 * goes on its own, so one can fail while another works.
 */
export class PublishTarget {
  constructor(
    private targets: TargetRepository,
    private media: MediaRepository,
    private tokens: AccessTokens,
    private publishers: Record<PlatformId, Publisher>,
    private deleteMedia: DeleteMedia,
    private queue: PublishQueue,
  ) {}

  async handle(message: PublishMessage, now = new Date()) {
    const target =
      message.kind === "publish" ? await this.targets.claim(message.targetId, now) : await this.targets.findProcessing(message.targetId);
    if (!target) {
      if (message.kind === "publish") await this.failIfStuck(message.targetId, now);
      return;
    }
    const checks = message.kind === "check" ? message.checks : 0;

    try {
      const { channel, accessToken } = await this.tokens.for(target.channelId);
      const [video, thumbnail] = await Promise.all([
        this.media.findById(target.post.videoId),
        target.post.thumbnailId ? this.media.findById(target.post.thumbnailId) : undefined,
      ]);
      if (!video) throw new PublishError("failed", "The video is no longer in storage. Upload it again.");

      const job = { post: target.post, target, account: channel.externalId, accessToken, video, thumbnail: thumbnail ?? null };
      const progress = await this.publishers[target.platform][message.kind === "publish" ? "start" : "check"](job);

      if (progress.status === "published") {
        await this.targets.update(target.id, { status: "published", externalId: progress.externalId, url: progress.url, error: null });
        await this.dropVideoOnceEverywhere(target.postId, video);
        return;
      }
      if (checks >= MAX_CHECKS) {
        throw new PublishError("failed", `${platforms[target.platform].name} took too long to process the video. Try again.`);
      }
      await this.targets.update(target.id, { status: "processing", containerId: progress.containerId, error: null });
      await this.queue.send({ kind: "check", targetId: target.id, checks: checks + 1 }, CHECK_EVERY_SECONDS);
    } catch (thrown) {
      await this.fail(target, message, thrown);
    }
  }

  private async failIfStuck(id: string, now: Date) {
    await this.targets.failIfStuck(
      id,
      new Date(now.getTime() - STUCK_AFTER_MS),
      "Posting stopped half-way. Check the channel, then choose Try again.",
    );
  }

  /** A failure worth trying again goes back on the queue for a minute later, up to 3 tries. Others fail for good. */
  private async fail(target: DueTarget, message: PublishMessage, thrown: unknown) {
    if (!(thrown instanceof PublishError)) console.error("Posting", target.id, thrown);
    const failure = thrown instanceof PublishError ? thrown : new PublishError("retry", "Something went wrong while posting. Cadence tries again.");
    if (failure.kind === "revoked") await this.tokens.revoke(target.channelId);

    const attempts = target.attempts + 1;
    if (failure.kind === "retry" && attempts < MAX_ATTEMPTS) {
      await this.targets.update(target.id, { status: message.kind === "publish" ? "scheduled" : "processing", attempts, error: failure.message });
      await this.queue.send(message, RETRY_AFTER_SECONDS);
      return;
    }
    await this.targets.update(target.id, { status: "failed", attempts, error: failure.message });
  }

  /**
   * Storage costs money, so a video is deleted once its post is on every channel. The thumbnail stays,
   * to show the post. A channel that failed keeps the video, to try again.
   */
  private async dropVideoOnceEverywhere(postId: string, video: StoredMedia) {
    if (await this.targets.allPublished(postId)) await this.deleteMedia.remove([video]);
  }
}
