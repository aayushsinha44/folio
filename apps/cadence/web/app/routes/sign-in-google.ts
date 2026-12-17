import { redirect } from "react-router";
import { authenticate } from "../lib/auth";

/** Sends the user to Google. */
export async function clientAction() {
  const body = { provider: "google", callbackURL: "/home", errorCallbackURL: "/sign-in" };
  const result = await authenticate("sign-in/social", body);
  return result instanceof Response ? result : redirect("/sign-in?error=google");
}

export const clientLoader = () => redirect("/sign-in");
