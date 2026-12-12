import { data } from "react-router";
import { themeCookie, toTheme } from "../lib/theme.server";
import type { Route } from "./+types/theme";

/** Remembers the light or dark mode chosen in this browser. */
export async function action({ request }: Route.ActionArgs) {
  const theme = toTheme((await request.formData()).get("theme"));
  return data(null, { headers: { "Set-Cookie": await themeCookie(theme) } });
}
