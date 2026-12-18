import { withMcp } from "@foundry/mcp";
import { app } from "./app";
import { folioTools } from "./adapters/mcp/tools";
import { runDailyJob } from "./daily-job";

/** The API, with the MCP server for agents in front of it, which they sign in to through the browser. */
const fetch = withMcp<Env>({ name: "Folio", version: "1.0.0", app, tools: folioTools });

export default {
  fetch,
  scheduled: (controller, env) => runDailyJob(env, controller.scheduledTime),
} satisfies ExportedHandler<Env>;
