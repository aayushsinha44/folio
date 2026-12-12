import { data } from "react-router";
import { toTheme } from "../lib/theme";
import { themeCookie } from "../lib/theme.server";
import type { Route } from "./+types/theme";

/** Remembers the theme chosen in this browser, or forgets it. */
export async function action({ request }: Route.ActionArgs) {
  const theme = toTheme((await request.formData()).get("theme"));
  return data(null, { headers: { "Set-Cookie": await themeCookie(theme) } });
}
