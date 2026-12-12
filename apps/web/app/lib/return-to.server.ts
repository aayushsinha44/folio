import { createCookie } from "react-router";

/** Remembers the page someone wanted while they sign in, such as an invite link. */
const cookie = createCookie("return_to", { httpOnly: true, sameSite: "lax", path: "/", maxAge: 3600 });

export const rememberPage = async (request: Request) => ({
  "Set-Cookie": await cookie.serialize(new URL(request.url).pathname),
});

export const getRememberedPage = (request: Request): Promise<string | null> =>
  cookie.parse(request.headers.get("Cookie"));

export const forgetPage = async () => ({ "Set-Cookie": await cookie.serialize("", { maxAge: 0 }) });
