import type { ReadSource } from "../../application/ports/read-source";
import { readFeed } from "./read-feed";
import { readHackerNews } from "./read-hacker-news";
import { readLinks } from "./read-links";

export const readSource: ReadSource = (source, limit) => {
  switch (source.kind) {
    case "feed":
      return readFeed(source, limit);
    case "links":
      return readLinks(source, limit);
    case "hacker-news":
      return readHackerNews(source, limit);
  }
};
