import type { Source } from "../domain/source";
import type { PostRepository } from "./ports/post-repository";
import type { ReadSource } from "./ports/read-source";

/** Saves what is new in every source. One that fails does not stop the others. */
export class CollectPosts {
  constructor(
    private sources: Source[],
    private read: ReadSource,
    private posts: PostRepository,
    private limit: number,
  ) {}

  async execute() {
    const results = await Promise.allSettled(this.sources.map((source) => this.read(source, this.limit)));

    // In order, because an article in two sources belongs to the one listed first.
    for (const [index, { id }] of this.sources.entries()) {
      const result = results[index]!;
      if (result.status === "rejected") {
        console.error(`${id}: failed`, result.reason);
      } else if (result.value.length === 0) {
        console.error(`${id}: no posts found`);
      } else {
        console.log(`${id}: ${await this.posts.addNew(id, result.value)} new of ${result.value.length}`);
      }
    }
  }
}
