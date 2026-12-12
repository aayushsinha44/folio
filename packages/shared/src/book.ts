import type { Currency } from "./currency";
import type { Period } from "./period";

export const roles = ["admin", "member"] as const;
export type Role = (typeof roles)[number];

export type Book = { id: string; name: string; currency: Currency; period: Period };

/** Someone who can be picked as "paid by". Has an invite until they join. */
export type Person = { id: string; name: string; invite?: { token: string; expiresAt: string } };

export type BookDetails = Book & { people: Person[]; categories: string[]; tags: string[] };

export type InvitePreview = { bookName: string; name: string };
