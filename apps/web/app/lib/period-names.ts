import type { Period } from "@expense/shared";

export const periodNames: Record<Period, string> = {
  monthly: "Monthly",
  weekly: "Weekly",
  quarterly: "Quarterly",
  yearly: "Yearly",
  none: "None, show everything together",
};
