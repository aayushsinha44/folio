import type { Source } from "../domain/source";

const feed = (id: string, name: string, url: string): Source => ({
  id,
  name,
  topic: "engineering",
  kind: "feed",
  url,
});

/** Left out: LinkedIn forbids automated reading, and DoorDash blocks it. */
export const engineering: Source[] = [
  feed("netflix", "Netflix", "https://netflixtechblog.com/feed"),
  feed("spotify", "Spotify", "https://engineering.atspotify.com/feed"),
  feed("meta", "Meta", "https://engineering.fb.com/feed/"),
  feed("cloudflare", "Cloudflare", "https://blog.cloudflare.com/rss/"),
  {
    id: "github",
    name: "GitHub",
    topic: "engineering",
    kind: "links",
    // Its feed covers the whole company.
    url: "https://blog.github.com/engineering/",
    match: /^https:\/\/blog\.github\.com\/engineering\/(?!page\/)[^/]+\/[^/]+\/$/,
  },
  feed("stripe", "Stripe", "https://stripe.com/blog/feed.rss"),
  feed("airbnb", "Airbnb", "https://medium.com/feed/airbnb-engineering"),
  feed("pinterest", "Pinterest", "https://medium.com/feed/pinterest-engineering"),
  feed("slack", "Slack", "https://slack.engineering/feed/"),
  feed("discord", "Discord", "https://discord.com/blog/rss.xml"),
  feed("dropbox", "Dropbox", "https://dropbox.tech/feed"),
  feed("shopify", "Shopify", "https://shopify.engineering/blog.atom"),
  feed("figma", "Figma", "https://www.figma.com/blog/feed/atom.xml"),
  feed("datadog", "Datadog", "https://www.datadoghq.com/blog/engineering/index.xml"),
  feed("grab", "Grab", "https://engineering.grab.com/feed.xml"),
  feed("canva", "Canva", "https://www.canva.dev/blog/engineering/feed.xml"),
  feed("lyft", "Lyft", "https://eng.lyft.com/feed"),
  feed("instacart", "Instacart", "https://tech.instacart.com/feed"),
  feed("aws-architecture", "AWS Architecture", "https://aws.amazon.com/blogs/architecture/feed/"),
  feed("all-things-distributed", "All Things Distributed", "https://www.allthingsdistributed.com/atom.xml"),
  // Uber blocks automated reading of its blog, so we take what reached Hacker News.
  {
    id: "uber",
    name: "Uber",
    topic: "engineering",
    kind: "hacker-news",
    minPoints: 2,
    // Each article also has an address for every country. We keep the one for the US.
    site: { search: "uber.com/blog", match: /^https:\/\/www\.uber\.com\/(us\/en\/)?blog\/[^/]+/ },
  },
];
