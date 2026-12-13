import { cleanUrl } from "../../domain/clean-url";
import { newest } from "../../domain/post";
import type { HackerNewsSource } from "../../domain/source";
import { toDate } from "./clean";
import { get } from "./get";

type Story = { title: string; url?: string; created_at: string };

/** Uses the search API at https://hn.algolia.com/api, which can filter by points and site. */
export async function readHackerNews({ minPoints, site }: HackerNewsSource, limit: number) {
  const api = new URL("https://hn.algolia.com/api/v1/search_by_date");
  api.search = new URLSearchParams({
    tags: "story",
    numericFilters: `points>=${minPoints}`,
    hitsPerPage: "100",
    ...(site && { query: site.search, restrictSearchableAttributes: "url" }),
  }).toString();

  const { hits } = await (await get(api)).json<{ hits: Story[] }>();
  const posts = hits.flatMap(({ title, url, created_at }) =>
    // Questions to the community have no address.
    url && (!site || site.match.test(url))
      ? { url: cleanUrl(url), title, summary: null, publishedAt: toDate(created_at) }
      : [],
  );
  return newest(posts, limit);
}
