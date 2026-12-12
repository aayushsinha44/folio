import type { BudgetUse } from "@folio/shared";
import type { SentAlert } from "../application/ports/alert-repository";

export type DueAlert = { use: BudgetUse; level: number };

/** The budgets that reached a higher level than was sent before, with only the highest level. */
export function dueAlerts(uses: BudgetUse[], periodStart: string, sent: SentAlert[]): DueAlert[] {
  return uses.flatMap((use) => {
    const level = Math.max(0, ...use.alertAt.filter((percent) => use.ratio * 100 >= percent));
    const lastSent = Math.max(
      0,
      ...sent
        .filter((alert) => alert.targetId === use.targetId)
        .filter((alert) => alert.periodStart === periodStart && alert.amount === use.amount)
        .map((alert) => alert.level),
    );
    return level > lastSent ? [{ use, level }] : [];
  });
}
