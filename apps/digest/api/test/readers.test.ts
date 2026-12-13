import { afterEach, expect, test, vi } from "vitest";
import { readSource } from "../src/adapters/readers/read-source";

const about = { id: "example", name: "Example", topic: "tech" } as const;

/** Answers requests with these pages, by address without its query. */
const serve = (pages: Record<string, string>) =>
  vi.stubGlobal("fetch", async (url: string | URL) => {
    const page = pages[String(url).split("?")[0]!];
    return new Response(page, { status: page === undefined ? 404 : 200 });
  });

afterEach(() => vi.unstubAllGlobals());

const feed = { ...about, kind: "feed", url: "https://example.com/feed" } as const;

test("reads RSS, newest first, without tracking or HTML", async () => {
  serve({
    [feed.url]: `<rss xmlns:atom="http://www.w3.org/2005/Atom"><channel><item>
        <title>Old</title><link>https://example.com/old</link><pubDate>Tue, 01 Dec 2026 10:00:00 GMT</pubDate>
      </item><item>
        <title><![CDATA[Fast &#8217;n&#8217; safe]]></title>
        <atom:link href="https://example.com/wrong" rel="self"/>
        <link>https://example.com/new?id=1&amp;source=rss----1&amp;utm_source=x#top</link>
        <description>&lt;p&gt;How we  did it&lt;/p&gt;</description>
        <pubDate>Wed, 02 Dec 2026 10:00:00 GMT</pubDate>
      </item><item><title>Undated</title><link>/undated</link></item></channel></rss>`,
  });

  expect(await readSource(feed, 2)).toEqual([
    {
      url: "https://example.com/new?id=1",
      title: "Fast ’n’ safe",
      summary: "How we did it",
      publishedAt: new Date("2026-12-02T10:00:00Z"),
    },
    { url: "https://example.com/old", title: "Old", summary: null, publishedAt: new Date("2026-12-01T10:00:00Z") },
  ]);
});

test("reads Atom", async () => {
  serve({
    [feed.url]: `<feed xmlns="http://www.w3.org/2005/Atom"><entry><title>Post</title>
      <link rel="self" href="https://example.com/self"/><link rel="alternate" href="/post"/>
      <updated>2026-12-03T00:00:00Z</updated><published>2026-12-02T00:00:00Z</published>
      <summary>Short</summary></entry></feed>`,
  });

  expect(await readSource(feed, 5)).toEqual([
    { url: "https://example.com/post", title: "Post", summary: "Short", publishedAt: new Date("2026-12-02T00:00:00Z") },
  ]);
});

test("reads the articles a page links to, once each", async () => {
  serve({
    "https://example.com/blog": `<a href="/blog/a">A</a><a href="/blog/a#end">A</a><a href="/about">About</a>`,
    "https://example.com/blog/a": `<meta property="og:title" content="A &amp; B">
      <meta property="article:published_time" content="2026-12-01T00:00:00Z">`,
  });
  const match = /\/blog\/[^/]+$/;

  expect(await readSource({ ...about, kind: "links", url: "https://example.com/blog", match }, 5)).toEqual([
    { url: "https://example.com/blog/a", title: "A & B", summary: null, publishedAt: new Date("2026-12-01T00:00:00Z") },
  ]);
});

test("reads Hacker News stories of one site, once each", async () => {
  const created_at = "2026-12-01T00:00:00Z";
  const hits = [
    { title: "Ask HN", created_at },
    { title: "Other", url: "https://other.com/a", created_at },
    { title: "Ours", url: "https://example.com/blog/a", created_at },
    { title: "Ours", url: "https://example.com/blog/a?utm_source=x", created_at },
  ];
  serve({ "https://hn.algolia.com/api/v1/search_by_date": JSON.stringify({ hits }) });

  const site = { search: "example.com/blog", match: /^https:\/\/example\.com\/blog\// };
  const found = await readSource({ ...about, kind: "hacker-news", minPoints: 1, site }, 5);
  expect(found.map(({ title }) => title)).toEqual(["Ours"]);
});

test("fails when the site refuses", async () => {
  serve({});
  await expect(readSource(feed, 5)).rejects.toThrow("answered 404");
});
