import type { Book, Budget } from "@folio/shared";

export type Recipient = { name: string; email: string };

/** A book with budgets that have alerts, and the people who want to get them. */
export type AlertBook = Book & { budgets: Budget[]; recipients: Recipient[] };

export type SentAlert = { targetId: string; periodStart: string; amount: number; level: number };

export interface AlertRepository {
  books(): Promise<AlertBook[]>;
  /** Alerts already sent for the budgets as they are now. */
  sent(): Promise<SentAlert[]>;
  markSent(alerts: SentAlert[]): Promise<void>;
}
