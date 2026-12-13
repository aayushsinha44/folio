export type Topic = "engineering" | "ai" | "tech";

type About = { id: string; name: string; topic: Topic };

/** An RSS or Atom feed. */
export type FeedSource = About & { kind: "feed"; url: string };

/** A page that lists articles, for sites without a feed. `match` picks the links that are articles. */
export type LinksSource = About & { kind: "links"; url: string; match: RegExp };

/**
 * Stories on Hacker News with enough points, from everywhere or only from one `site`. Its search also
 * finds similar addresses, so `match` picks the right ones.
 */
export type HackerNewsSource = About & {
  kind: "hacker-news";
  minPoints: number;
  site?: { search: string; match: RegExp };
};

export type Source = FeedSource | LinksSource | HackerNewsSource;
