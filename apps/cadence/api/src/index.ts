import { withMcp } from "@foundry/mcp";
import { cadenceTools } from "./adapters/mcp/tools";
import { app } from "./app";
import type { PublishMessage } from "./application/ports/publish-queue";
import { createContainer } from "./container";

/** The daily check of every channel's tokens. The other cron, every 30 minutes, sends due posts to the queue. */
const DAILY = "30 3 * * *";

/** A message the handler could not do, such as a bug, comes back a minute later, then goes to the dead-letter queue. */
const RETRY_AFTER_SECONDS = 60;

/** The API, with the MCP server for agents in front of it, which they sign in to through the browser. */
const fetch = withMcp<Env>({ name: "Cadence", version: "1.0.0", app, tools: cadenceTools });

export default {
  fetch,
  scheduled: async (controller, env) => {
    const container = await createContainer(env, env.APP_URL);
    if (controller.cron === DAILY) await container.checkChannels.execute();
    else await container.enqueueDue.run(new Date(controller.scheduledTime));
  },
  /** Posts publish here, a few seconds after they are due, one message at a time. */
  queue: async (batch, env) => {
    const container = await createContainer(env, env.APP_URL);
    for (const message of batch.messages) {
      try {
        await container.publishTarget.handle(message.body);
        message.ack();
      } catch (failure) {
        console.error("Queue message", message.body, failure);
        message.retry({ delaySeconds: RETRY_AFTER_SECONDS });
      }
    }
  },
} satisfies ExportedHandler<Env, PublishMessage>;
