import type { Post, PostInput } from "@cadence/shared";

export interface PostRepository {
  list(userId: string): Promise<Post[]>;
  /** Only the user's own. */
  find(userId: string, id: string): Promise<Post | undefined>;
  /** Creates the post, or replaces it and its platforms. */
  save(userId: string, id: string, post: PostInput): Promise<void>;
  delete(id: string): Promise<void>;
  /** Whether one of the user's posts uses this file. */
  usesMedia(userId: string, mediaId: string): Promise<boolean>;
}
