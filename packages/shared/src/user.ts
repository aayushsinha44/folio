import type { Currency } from "./currency";

/** `currency` is the default for new books. Null until their first visit, when it is worked out and saved. */
export type User = {
  id: string;
  name: string;
  email: string;
  /** False until someone who signed up with a password confirms the address. */
  emailVerified: boolean;
  currency: Currency | null;
};

/** How a user can sign in. */
export type SignInMethod = "credential" | "google";
