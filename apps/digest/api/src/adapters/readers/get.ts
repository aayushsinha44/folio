const TIMEOUT = 20_000;

/** Fetches a page, and fails unless the site answers with one. */
export async function get(url: string | URL) {
  const response = await fetch(url, {
    headers: { "User-Agent": "Mozilla/5.0 (compatible; Digest/1.0; feed reader)" },
    signal: AbortSignal.timeout(TIMEOUT),
  });
  if (!response.ok) {
    await response.body?.cancel();
    throw new Error(`${url} answered ${response.status}`);
  }
  return response;
}
