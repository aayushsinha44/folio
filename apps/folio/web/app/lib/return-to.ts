import { setCookie, takeCookie } from "@foundry/ui";

/** Remembers the page someone wanted while they sign in, such as an invite link. */
export const rememberPage = (url: string) => setCookie("return_to", new URL(url).pathname, 3600);

export const takeRememberedPage = () => takeCookie("return_to");
