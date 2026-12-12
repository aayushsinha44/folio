import { redirect } from "react-router";

/** Redirects, and shows a short message on the next page. `FlashMessage` reads the cookie. */
export const redirectWithFlash = (path: string, emoji: string, text: string) =>
  redirect(path, {
    headers: {
      "Set-Cookie": `flash=${encodeURIComponent(JSON.stringify({ emoji, text }))}; Path=/; Max-Age=20; SameSite=Lax`,
    },
  });
