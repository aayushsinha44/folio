const pad = (n: number) => String(n).padStart(2, "0");

/** A day as a key, in the person's own timezone, such as "2026-12-18". */
export const dayKey = (date: Date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

/** A month as it is written in the address, such as "2026-12". */
export const monthKey = (date: Date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}`;

/** The first day of the month an address names, or of this month. */
export function monthOf(value: string | null) {
  const match = value?.match(/^(\d{4})-(\d{2})$/);
  const now = new Date();
  return match ? new Date(Number(match[1]), Number(match[2]) - 1, 1) : new Date(now.getFullYear(), now.getMonth(), 1);
}

export const addMonths = (month: Date, count: number) => new Date(month.getFullYear(), month.getMonth() + count, 1);

/** The days shown for a month: whole weeks from Monday, with the days around it from the months next to it. */
export function weeksOf(month: Date) {
  const start = new Date(month);
  start.setDate(1 - ((start.getDay() + 6) % 7));
  const end = addMonths(month, 1);
  const days: Date[] = [];
  for (const day = new Date(start); day < end || days.length % 7 !== 0; day.setDate(day.getDate() + 1)) days.push(new Date(day));
  return days;
}
