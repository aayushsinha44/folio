export const currencies = ["INR", "USD"] as const;
export type Currency = (typeof currencies)[number];

const locales: Record<Currency, string> = { INR: "en-IN", USD: "en-US" };
const indianTimezones = ["Asia/Kolkata", "Asia/Calcutta"];

export const currencyFor = (timezone: string): Currency =>
  indianTimezones.includes(timezone) ? "INR" : "USD";

/** Turns "125.50" into 12550. Anything that is not an amount becomes NaN. */
export const toMinorUnits = (text: string) =>
  /^\d+(\.\d{1,2})?$/.test(text.trim()) ? Math.round(Number(text) * 100) : Number.NaN;

/** Turns 12550 into "₹125.50", and 12500 into "₹125". */
export const formatMoney = (amount: number, currency: Currency) =>
  new Intl.NumberFormat(locales[currency], {
    style: "currency",
    currency,
    minimumFractionDigits: amount % 100 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount / 100);
