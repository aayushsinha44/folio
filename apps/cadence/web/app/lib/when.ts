import { SCHEDULE_STEP_MINUTES } from "@cadence/shared";

const pad = (n: number) => String(n).padStart(2, "0");

/** A time as the person reads it, in their own timezone, such as "Thu 18 Dec, 6:00 pm". */
export const formatTime = (iso: string) =>
  new Intl.DateTimeFormat(undefined, { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }).format(
    new Date(iso),
  );

/** The value of a datetime-local field: the person's own time, without a timezone. */
export const toLocalInput = (date: Date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;

/** When to schedule a post for a day: the next time offered today, or 10:00 on a later day. */
export function timeOnDay(day: string) {
  const at = new Date(`${day}T10:00`);
  return at > new Date() ? at : nextSlot();
}

/** The times offered for a schedule are this far apart. Others can be typed, in `SCHEDULE_STEP_MINUTES`. */
export const OFFERED_STEP_MINUTES = 30;

/** The first time that can be chosen, or with a longer `step` the first one offered, on the person's own clock. */
export function nextSlot(step = OFFERED_STEP_MINUTES) {
  const at = new Date(Date.now() + SCHEDULE_STEP_MINUTES * 60 * 1000);
  at.setMinutes(Math.ceil((at.getMinutes() + at.getSeconds() / 60) / step) * step, 0, 0);
  return at;
}
