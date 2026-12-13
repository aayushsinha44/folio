import { createContainer } from "./container";

const DAY = 24 * 60 * 60 * 1000;

/** Runs every morning at 9 in India, see "triggers" in wrangler.jsonc. */
export async function runDailyJob(env: Env, now: number) {
  const container = await createContainer(env, env.APP_URL);
  const yesterday = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(now - DAY);
  await container.sendBudgetAlerts.execute(yesterday);
}
