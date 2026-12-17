import { redirect } from "react-router";
import { setCookie } from "./cookie";

/** Redirects, and shows a short message on the next page. `FlashMessage` reads the cookie. */
export function redirectWithFlash(path: string, emoji: string, text: string) {
  setCookie("flash", JSON.stringify({ emoji, text }), 20);
  return redirect(path);
}
