import type { PostRepository } from "../../application/ports/post-repository";
import type { Post } from "../../domain/post";
import type { Db } from "./db";
import { posts } from "./schema";

export class DrizzlePostRepository implements PostRepository {
  constructor(private db: Db) {}

  async addNew(sourceId: string, found: Post[]) {
    // One statement for each, because D1 allows only 100 values in a statement.
    const [first, ...rest] = found.map((post) =>
      this.db
        .insert(posts)
        .values({ ...post, sourceId })
        .onConflictDoNothing()
        .returning({ url: posts.url }),
    );
    if (!first) return 0;

    return (await this.db.batch([first, ...rest])).flat().length;
  }
}
