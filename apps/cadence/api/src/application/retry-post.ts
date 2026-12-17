import { AppError } from "@foundry/api";
import type { MediaRepository } from "./ports/media-repository";
import type { PostRepository } from "./ports/post-repository";

/** Sends a post again to the channels it failed on, at the scheduler's next run. The others are left as they are. */
export class RetryPost {
  constructor(
    private posts: PostRepository,
    private media: MediaRepository,
  ) {}

  async execute(userId: string, postId: string) {
    const post = await this.posts.find(userId, postId);
    if (!post) throw new AppError("not_found", "This post no longer exists.");
    if (!post.targets.some(({ status }) => status === "failed")) throw new AppError("conflict", "Nothing failed, so there is nothing to try again.");
    if (!(await this.media.find(userId, post.videoId))) throw new AppError("conflict", "The video is no longer in storage. Make a new post with it.");
    await this.posts.retryFailed(postId, new Date());
  }
}
