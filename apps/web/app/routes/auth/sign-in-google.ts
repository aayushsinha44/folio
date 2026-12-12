import { redirect } from "react-router";
import { authenticate } from "../../lib/auth.server";
import type { Route } from "./+types/sign-in-google";

/** Sends the user to Google. */
export async function action({ request }: Route.ActionArgs) {
  const body = { provider: "google", callbackURL: "/home", errorCallbackURL: "/sign-in" };
  const result = await authenticate(request, "sign-in/social", body);
  return result instanceof Response ? result : redirect("/sign-in?error=google");
}

export const loader = () => redirect("/sign-in");
