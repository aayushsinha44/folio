/** Small notes the app leaves for itself. They survive leaving the app, such as for Google. */
export const setCookie = (name: string, value: string, seconds: number) => {
  document.cookie = `${name}=${encodeURIComponent(value)}; Path=/; Max-Age=${seconds}; SameSite=Lax`;
};

/** Reads a cookie and removes it, so that it is used only once. */
export function takeCookie(name: string) {
  const value = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]+)`))?.[1];
  if (!value) return undefined;

  setCookie(name, "", 0);
  return decodeURIComponent(value);
}
