import { currencyFor, type User } from "@expense/shared";
import { send } from "./api.server";
import type { SignedInUser } from "./user-context";

/** The first time we see a user, saves a default currency that fits where they are. */
export async function ensureCurrency(
  request: Request,
  user: User,
  timezone: string,
): Promise<SignedInUser> {
  if (user.currency) return { ...user, currency: user.currency };

  const currency = currencyFor(timezone);
  await send(request, "/api/me", { method: "PUT", body: { name: user.name, currency } });
  return { ...user, currency };
}
