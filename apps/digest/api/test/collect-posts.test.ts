import { readdirSync, readFileSync } from "node:fs";
import { afterAll, beforeAll, expect, test, vi } from "vitest";
import { getPlatformProxy } from "wrangler";
import { createDb } from "../src/adapters/db/db";
import { DrizzlePostRepository } from "../src/adapters/db/drizzle-post-repository";
import { posts } from "../src/adapters/db/schema";
import { CollectPosts } from "../src/application/collect-posts";
import type { ReadSource } from "../src/application/ports/read-source";
import type { Source } from "../src/domain/source";
import { sources } from "../src/sources";

let platform: Awaited<ReturnType<typeof getPlatformProxy<Env>>>;

beforeAll(async () => {
  platform = await getPlatformProxy<Env>({ persist: false });
  const { DB } = platform.env;
  for (const file of readdirSync("migrations").filter((name) => name.endsWith(".sql")).sort()) {
    const statements = readFileSync(`migrations/${file}`, "utf8").split("--> statement-breakpoint");
    await DB.batch(statements.map((statement) => DB.prepare(statement)));
  }
});
afterAll(() => platform.dispose());

const source = (id: string): Source => ({ id, name: id, topic: "tech", kind: "feed", url: `https://${id}.com` });

test("saves each article once, for the first source, even when another source fails", async () => {
  const log = vi.spyOn(console, "log").mockReturnValue();
  const error = vi.spyOn(console, "error").mockReturnValue();

  const db = createDb(platform.env.DB);
  const read: ReadSource = async ({ id }) => {
    if (id === "broken") throw new Error("Not now");
    return ["shared", id].map((path) => ({
      url: `https://example.com/${path}`,
      title: path,
      summary: null,
      publishedAt: null,
    }));
  };
  const collect = new CollectPosts(["broken", "blog", "news"].map(source), read, new DrizzlePostRepository(db), 5);

  await collect.execute();
  await collect.execute();

  const saved = await db.select({ url: posts.url, sourceId: posts.sourceId }).from(posts).orderBy(posts.url);
  expect(saved).toEqual([
    { url: "https://example.com/blog", sourceId: "blog" },
    { url: "https://example.com/news", sourceId: "news" },
    { url: "https://example.com/shared", sourceId: "blog" },
  ]);
  expect(log.mock.calls.flat()).toEqual(["blog: 2 new of 2", "news: 1 new of 2", "blog: 0 new of 2", "news: 0 new of 2"]);
  expect(error).toHaveBeenCalledTimes(2);
});

test("every source has its own id", () => {
  expect(new Set(sources.map(({ id }) => id)).size).toBe(sources.length);
});
