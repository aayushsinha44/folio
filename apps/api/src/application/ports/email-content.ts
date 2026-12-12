import type { Book, BudgetUse } from "@folio/shared";

export type BudgetAlertContent = { book: Book; name: string; period: string; uses: BudgetUse[] };

/** `confirmUrl` is for people who have not proved that the address is theirs. */
export type WelcomeContent = { name: string; confirmUrl?: string };
