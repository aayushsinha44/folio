import { load } from "cheerio/slim";
import { cleanUrl } from "../../domain/clean-url";
import { newest } from "../../domain/post";
import type { FeedSource } from "../../domain/source";
import { plainText, toDate, toSummary } from "./clean";
import { get } from "./get";

/** Reads RSS, where posts are `item`, and Atom, where they are `entry`. */
export async function readFeed({ url }: FeedSource, limit: number) {
  const $ = load(await (await get(url)).text(), { xml: true });

  const entries = $("item, entry")
    .toArray()
    .flatMap((element) => {
      const entry = $(element);
      const text = (name: string) => entry.children(name).first().text().trim();

      const link = entry.children("link:not([rel]), link[rel=alternate]").first();
      const address = link.attr("href") ?? link.text().trim();
      const title = text("title");
      if (!address || !title) return [];

      return {
        url: cleanUrl(address, url),
        title,
        summary: text("description") || text("summary"),
        publishedAt: toDate(text("pubDate") || text("published") || text("dc\\:date") || text("updated")),
      };
    });

  // Cleaning is the slow part, so only the posts we keep get it.
  return newest(entries, limit).map((post) => ({
    ...post,
    title: plainText(post.title),
    summary: toSummary(post.summary ?? ""),
  }));
}
