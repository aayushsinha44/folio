import type { PublishQueue } from "./ports/publish-queue";
import type { TargetRepository } from "./ports/target-repository";
import { STUCK_AFTER_MS } from "./publish-target";
import { sendWhenDue } from "./send-when-due";

/** How often the cron runs, in api/wrangler.jsonc, with a margin so that nothing falls between two runs. */
const CRON_EVERY_MS = 30 * 60 * 1000;
const LOOK_AHEAD_MS = CRON_EVERY_MS + 5 * 60 * 1000;
/** A post processing that nothing looked at for this long has lost its check. */
const STALE_AFTER_MS = 10 * 60 * 1000;

/**
 * The cron, every 30 minutes, which only finds what needs work and sends it to the queue: posts due before
 * its next run (those scheduled further ahead than the queue waits, and any whose message was lost),
 * Instagram posts nothing has checked lately, and posts whose run stopped half-way, which the queue's
 * handler fails. A second message for a post is harmless, as only one can claim it.
 */
export class EnqueueDue {
  constructor(
    private targets: TargetRepository,
    private queue: PublishQueue,
  ) {}

  async run(now = new Date()) {
    const ago = (ms: number) => new Date(now.getTime() - ms);
    for (const { id, publishAt } of await this.targets.dueBy(new Date(now.getTime() + LOOK_AHEAD_MS))) {
      await sendWhenDue(this.queue, [id], publishAt, now);
    }
    for (const id of await this.targets.staleProcessing(ago(STALE_AFTER_MS))) {
      await this.queue.send({ kind: "check", targetId: id, checks: 0 });
    }
    for (const id of await this.targets.stuckPosting(ago(STUCK_AFTER_MS))) {
      await this.queue.send({ kind: "publish", targetId: id });
    }
  }
}
