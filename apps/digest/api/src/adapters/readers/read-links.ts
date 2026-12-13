import { load } from "cheerio/slim";
import { cleanUrl } from "../../domain/clean-url";
import { newest, type Post } from "../../domain/post";
import type { LinksSource } from "../../domain/source";
import { toDate, toSummary } from "./clean";
import { get } from "./get";

/** Finds the articles on a page that lists them, then opens each for its title and date. */
export async function readLinks({ url, match }: LinksSource, limit: number) {
  const $ = load(await (await get(url)).text());
  const addresses = $("a[href]")
    .toArray()
    .map((link) => $(link).attr("href")!)
    .filter((address) => URL.canParse(address, url))
    .map((address) => cleanUrl(address, url))
    .filter((address) => match.test(address));

  const articles = [...new Set(addresses)].slice(0, limit);
  return newest(await Promise.all(articles.map(readArticle)), limit);
}

async function readArticle(url: string): Promise<Post> {
  const $ = load(await (await get(url)).text());
  const meta = (name: string) => $(`meta[property="${name}"]`).attr("content");

  const title = meta("og:title") ?? $("title").text().trim();
  if (!title) throw new Error(`${url} has no title`);

  return {
    url,
    title,
    summary: toSummary(meta("og:description")),
    publishedAt: toDate(meta("article:published_time")),
  };
}
