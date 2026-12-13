import type { Source } from "../domain/source";

const feed = (id: string, name: string, url: string): Source => ({ id, name, topic: "tech", kind: "feed", url });

export const tech: Source[] = [
  feed("pragmatic-engineer", "The Pragmatic Engineer", "https://newsletter.pragmaticengineer.com/feed"),
  feed("bytebytego", "ByteByteGo", "https://blog.bytebytego.com/feed"),
  feed("infoq", "InfoQ", "https://feed.infoq.com/"),
  { id: "hacker-news", name: "Hacker News", topic: "tech", kind: "hacker-news", minPoints: 200 },
];
