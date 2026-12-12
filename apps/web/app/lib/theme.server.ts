import { createCookie } from "react-router";
import { type Theme, themes } from "./theme";

const cookie = createCookie("theme", {
  path: "/",
  maxAge: 365 * 24 * 60 * 60,
  sameSite: "lax",
  httpOnly: true,
});

export const toTheme = (value: unknown): Theme => themes.find((theme) => theme === value) ?? "auto";

export const readTheme = async (request: Request) => toTheme(await cookie.parse(request.headers.get("Cookie")));

export const themeCookie = (theme: Theme) => cookie.serialize(theme);
