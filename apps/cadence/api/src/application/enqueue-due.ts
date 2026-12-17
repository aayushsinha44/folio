import type { PublishQueue } from "./ports/publish-queue";
import type { TargetRepository } from "./ports/target-repository";
import { sendWhenDue } from "./send-when-due";

/** How often the cron runs, in api/wrangler.jsonc, with a margin so that nothing falls between two runs. */
const CRON_EVERY_MS = 30 * 60 * 1000;
const LOOK_AHEAD_MS = CRON_EVERY_MS + 5 * 60 * 1000;
/** A run that took a post this long ago and did not finish has stopped. */
const STUCK_AFTER_MS = 20 * 60 * 1000;
/** A post processing that nothing looked at for this long has lost its check. */
const STALE_AFTER_MS = 10 * 60 * 1000;

/**
 * The cron, every 30 minutes, which posts nothing itself: it sends to the queue the posts due before its
 * next run (those scheduled further ahead than the queue waits, and any whose message was lost), checks
 * again on Instagram posts nothing has looked at, and fails runs that stopped half-way. A second message
 * for a post is harmless, as only one can claim it.
 */
export class EnqueueDue {
  constructor(
    private targets: TargetRepository,
    private queue: PublishQueue,
  ) {}

  async run(now = new Date()) {
    await this.targets.failStuck(
      new Date(now.getTime() - STUCK_AFTER_MS),
      "Posting stopped half-way. Check the channel, then choose Try again.",
    );
    for (const { id, publishAt } of await this.targets.dueBy(new Date(now.getTime() + LOOK_AHEAD_MS))) {
      await sendWhenDue(this.queue, [id], publishAt, now);
    }
    for (const id of await this.targets.staleProcessing(new Date(now.getTime() - STALE_AFTER_MS))) {
      await this.queue.send({ kind: "check", targetId: id, checks: 0 });
    }
  }
}
