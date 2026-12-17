import type { PublishMessage, PublishQueue } from "../../application/ports/publish-queue";

/** A Cloudflare Queue, which delivers each message to this same Worker's `queue` handler. */
export class CloudflarePublishQueue implements PublishQueue {
  constructor(private queue: Queue<PublishMessage>) {}

  async send(message: PublishMessage, delaySeconds = 0) {
    await this.queue.send(message, { delaySeconds });
  }
}
