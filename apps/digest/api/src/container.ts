import { createDb } from "./adapters/db/db";
import { DrizzlePostRepository } from "./adapters/db/drizzle-post-repository";
import { readSource } from "./adapters/readers/read-source";
import { CollectPosts } from "./application/collect-posts";
import { sources } from "./sources";

export function createContainer(env: Env) {
  const posts = new DrizzlePostRepository(createDb(env.DB));

  return {
    collectPosts: new CollectPosts(sources, readSource, posts, env.POSTS_PER_SOURCE),
  };
}
