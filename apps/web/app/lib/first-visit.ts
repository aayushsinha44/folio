import { currencyFor, type User } from "@folio/shared";
import { send } from "./api";
import type { SignedInUser } from "./user-context";

/** The first time we see a user, saves a default currency that fits where they are. */
export async function ensureCurrency(user: User): Promise<SignedInUser> {
  if (user.currency) return { ...user, currency: user.currency };

  const currency = currencyFor(Intl.DateTimeFormat().resolvedOptions().timeZone);
  await send("/api/me", { method: "PUT", body: { name: user.name, currency } });
  return { ...user, currency };
}
