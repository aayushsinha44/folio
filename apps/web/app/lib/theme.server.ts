import { createCookie } from "react-router";
import { type Theme, toTheme } from "./theme";

const cookie = createCookie("theme", {
  path: "/",
  maxAge: 365 * 24 * 60 * 60,
  sameSite: "lax",
  httpOnly: true,
});

export const readTheme = async (request: Request) => toTheme(await cookie.parse(request.headers.get("Cookie")));

/** Without a theme, the cookie is removed. */
export const themeCookie = (theme?: Theme) =>
  theme ? cookie.serialize(theme) : cookie.serialize("", { maxAge: 0 });
