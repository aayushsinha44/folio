import { redirect } from "react-router";
import { redirectWithFlash } from "../../lib/flash";
import type { Route } from "./+types/email-confirmed";

/** Where the link in the welcome email ends up. If it no longer works, the profile page offers a new one. */
export function clientLoader({ request }: Route.ClientLoaderArgs) {
  const failed = new URL(request.url).searchParams.has("error");
  return failed ? redirect("/profile") : redirectWithFlash("/home", "🎉", "Your email is confirmed");
}
