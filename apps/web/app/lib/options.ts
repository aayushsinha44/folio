import { currencies, type Currency, type Period } from "@expense/shared";

export const periodNames: Record<Period, string> = {
  monthly: "Monthly",
  weekly: "Weekly",
  quarterly: "Quarterly",
  yearly: "Yearly",
  none: "All time",
};

const currencyNames: Record<Currency, string> = {
  INR: "Indian rupee (₹)",
  USD: "US dollar ($)",
};

export const periodOptions = Object.entries(periodNames).map(([value, label]) => ({ value, label }));
export const currencyOptions = currencies.map((value) => ({ value, label: currencyNames[value] }));
