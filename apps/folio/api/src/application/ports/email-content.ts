import type { Book, BudgetUse } from "@folio/shared";

export type BudgetAlertContent = { book: Book; name: string; period: string; uses: BudgetUse[] };

/** `name` is what the person is called in the book until they join. */
export type InviteContent = { inviter: string; bookName: string; name: string; token: string };

/** `confirmUrl` is for people who have not proved that the address is theirs. */
export type WelcomeContent = { name: string; confirmUrl?: string };
