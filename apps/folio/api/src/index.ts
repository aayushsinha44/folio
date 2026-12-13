import { app } from "./app";
import { runDailyJob } from "./daily-job";

export default {
  fetch: app.fetch,
  scheduled: (controller, env) => runDailyJob(env, controller.scheduledTime),
} satisfies ExportedHandler<Env>;
