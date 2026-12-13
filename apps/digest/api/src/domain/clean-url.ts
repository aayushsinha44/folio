/** Removes what only tracks the reader, so the same article always has the same address. */
export function cleanUrl(address: string, base?: string) {
  const url = new URL(address, base);
  url.hash = "";

  for (const [name, value] of [...url.searchParams]) {
    // Medium adds "source=rss-..." to every link in its feeds.
    if (name.startsWith("utm_") || (name === "source" && value.startsWith("rss"))) {
      url.searchParams.delete(name);
    }
  }
  return url.href;
}
