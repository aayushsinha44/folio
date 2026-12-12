import type { Currency } from "./currency";

/** `currency` is the default for new books. Null until their first visit, when it is worked out and saved. */
export type User = { id: string; name: string; email: string; currency: Currency | null };

/** How a user can sign in. */
export type SignInMethod = "credential" | "google";
