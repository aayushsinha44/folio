import type { Budget } from "./budget";
import type { Currency } from "./currency";
import type { Period } from "./period";

export const roles = ["admin", "member"] as const;
export type Role = (typeof roles)[number];

export type Book = { id: string; name: string; currency: Currency; period: Period };

/**
 * Everyone expenses can be recorded for.
 * joined: can open the book. invited: can join with their link. tracked: has no access.
 */
export type Person = {
  id: string;
  name: string;
  access: "joined" | "invited" | "tracked";
  inviteToken: string | null;
};

/** `personId` is the user's own entry in `people`. */
export type BookDetails = Book & {
  role: Role;
  personId: string;
  /** Whether the user gets an email when a budget reaches one of its alerts. */
  budgetAlerts: boolean;
  people: Person[];
  categories: string[];
  tags: string[];
  budgets: Budget[];
};

export type InvitePreview = { bookName: string; name: string };
