import { z } from "zod";

/** Scheduled times are in steps of 5 minutes. The queue delivers a post at its time, whatever the cron's pace. */
export const SCHEDULE_STEP_MINUTES = 5;

/** When a post goes out: kept as a draft, at the scheduler's next run, or at a chosen time. */
export const whenSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("draft") }),
  z.object({ type: z.literal("now") }),
  z.object({ type: z.literal("schedule"), at: z.iso.datetime({ offset: true, message: "Choose a date and time" }) }),
]);

export type When = z.infer<typeof whenSchema>;

/** Why a time cannot be chosen, or nothing. */
export function scheduleProblem(at: Date, now = new Date()) {
  if (at.getTime() <= now.getTime()) return "Choose a time in the future, or Post now.";
  if (at.getUTCMinutes() % SCHEDULE_STEP_MINUTES !== 0 || at.getUTCSeconds() !== 0) {
    return `Choose a time in steps of ${SCHEDULE_STEP_MINUTES} minutes.`;
  }
  return undefined;
}
