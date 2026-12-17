import { POSTS_PER_PAGE, type PostPage, type PostQuery } from "@cadence/shared";
import type { PostRepository } from "./ports/post-repository";

/** Enough for a month in the calendar. */
const MOST_IN_A_RANGE = 1000;

/** A page of the user's posts, newest first, or every post that goes out in a range, for the calendar. */
export class ListPosts {
  constructor(
    private posts: PostRepository,
    private pageSize = POSTS_PER_PAGE,
  ) {}

  async execute(userId: string, query: PostQuery): Promise<PostPage> {
    if (query.from || query.to) return { posts: await this.posts.list(userId, { ...query, size: MOST_IN_A_RANGE }), next: null };

    // One more than fits, to know whether there is a page after this one.
    const posts = await this.posts.list(userId, { after: query.after, size: this.pageSize + 1 });
    const shown = posts.slice(0, this.pageSize);
    return { posts: shown, next: posts.length > this.pageSize ? shown.at(-1)!.id : null };
  }
}
