/** How a book's expenses are split. "none" shows everything together. */
export const periods = ["none", "weekly", "monthly", "quarterly", "yearly"] as const;
export type Period = (typeof periods)[number];

/** First and last day, as YYYY-MM-DD. Empty means all time. */
export type DateRange = { from?: string; to?: string };

type PeriodView = { label: string; range: DateRange; previous?: string; next?: string };

const DAY = 24 * 60 * 60 * 1000;
const monthsIn = { monthly: 1, quarterly: 3, yearly: 12 };

const toText = (date: Date) => date.toISOString().slice(0, 10);
const show = (date: Date, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("en-GB", { ...options, timeZone: "UTC" }).format(date);

/** The first day of the period that contains `date`, and of the one after it. */
function bounds(period: Exclude<Period, "none">, date: Date) {
  if (period === "weekly") {
    const daysSinceMonday = (date.getUTCDay() + 6) % 7;
    const start = new Date(date.getTime() - daysSinceMonday * DAY);
    return { start, end: new Date(start.getTime() + 7 * DAY) };
  }

  const months = monthsIn[period];
  const year = date.getUTCFullYear();
  const month = Math.floor(date.getUTCMonth() / months) * months;
  return { start: new Date(Date.UTC(year, month)), end: new Date(Date.UTC(year, month + months)) };
}

function label(period: Exclude<Period, "none">, start: Date, last: Date) {
  if (period === "yearly") return show(start, { year: "numeric" });
  if (period === "monthly") return show(start, { month: "long", year: "numeric" });

  const day = period === "weekly" ? "numeric" : undefined;
  const first = show(start, { day, month: "short" });
  return `${first} – ${show(last, { day, month: "short", year: "numeric" })}`;
}

/** The period that contains `date`, with a date inside the ones before and after it. */
export function periodAt(period: Period, date: string): PeriodView {
  if (period === "none") return { label: "All time", range: {} };

  const { start, end } = bounds(period, new Date(date));
  const last = new Date(end.getTime() - DAY);

  return {
    label: label(period, start, last),
    range: { from: toText(start), to: toText(last) },
    previous: toText(new Date(start.getTime() - DAY)),
    next: toText(end),
  };
}
