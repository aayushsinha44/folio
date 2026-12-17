import type { PublishQueue } from "./ports/publish-queue";

/**
 * The longest a message waits in the queue. Cloudflare allows 24 hours, and keeps messages for 24 hours on
 * the Free plan, so a later post is left for the cron, which sends it once it is near.
 */
export const MAX_DELAY_SECONDS = 12 * 60 * 60;

/** Sends each channel's post to the queue, to arrive at `publishAt`. Ones further away than the queue waits are left for the cron. */
export async function sendWhenDue(queue: PublishQueue, targetIds: string[], publishAt: Date, now = new Date()) {
  const delay = Math.max(0, Math.ceil((publishAt.getTime() - now.getTime()) / 1000));
  if (delay > MAX_DELAY_SECONDS) return;
  for (const targetId of targetIds) await queue.send({ kind: "publish", targetId }, delay);
}
