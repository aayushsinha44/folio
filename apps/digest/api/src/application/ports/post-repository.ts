import type { Post } from "../../domain/post";

export interface PostRepository {
  /** Saves the posts that are not there yet, and returns how many were new. */
  addNew(sourceId: string, posts: Post[]): Promise<number>;
}
