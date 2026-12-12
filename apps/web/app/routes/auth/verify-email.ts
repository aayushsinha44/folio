import { redirect } from "react-router";
import { callApi } from "../../lib/api.server";
import { redirectWithFlash } from "../../lib/flash.server";
import type { Route } from "./+types/verify-email";

/** The link in the welcome email. If it no longer works, the profile page offers a new one. */
export async function loader({ request }: Route.LoaderArgs) {
  const { pathname, search } = new URL(request.url);
  const response = await callApi(request, pathname + search);
  const next = response.headers.get("Location");

  const isConfirmed = next !== null && !next.includes("error=");
  return isConfirmed ? redirectWithFlash("/home", "🎉", "Your email is confirmed") : redirect("/profile");
}
