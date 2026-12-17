import { app } from "./app";
import { createContainer } from "./container";

/** The daily check of every channel's tokens. The other cron is the scheduler, every 30 minutes. */
const DAILY = "30 3 * * *";

export default {
  fetch: app.fetch,
  scheduled: async (controller, env) => {
    const container = await createContainer(env, env.APP_URL);
    if (controller.cron === DAILY) await container.checkChannels.execute();
    else await container.publishDue.run(new Date(controller.scheduledTime));
  },
} satisfies ExportedHandler<Env>;
