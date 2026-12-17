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

/** When to schedule a post for a day: the next step today, or 10:00 on a later day. */
export function timeOnDay(day: string) {
  const at = new Date(`${day}T10:00`);
  return at > new Date() ? at : nextSlot();
}

/** The first step at least one step away, to start a schedule from. */
export function nextSlot(now = new Date()) {
  const step = SCHEDULE_STEP_MINUTES * 60 * 1000;
  return new Date(Math.ceil((now.getTime() + step) / step) * step);
}
