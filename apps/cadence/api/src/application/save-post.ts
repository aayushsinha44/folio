import { type PostInput, platformIds, videoProblem } from "@cadence/shared";
import { AppError } from "@foundry/api";
import type { DeleteMedia } from "./delete-media";
import type { MediaRepository } from "./ports/media-repository";
import type { PostRepository } from "./ports/post-repository";

/** Creates a post, or changes one. A video or thumbnail it no longer uses is thrown away. */
export class SavePost {
  constructor(
    private posts: PostRepository,
    private media: MediaRepository,
    private deleteMedia: DeleteMedia,
  ) {}

  async execute(userId: string, postId: string | undefined, input: PostInput) {
    const before = postId ? await this.posts.find(userId, postId) : undefined;
    if (postId && !before) throw new AppError("not_found", "This post no longer exists.");

    const video = await this.readyFile(userId, input.videoId, "video");
    if (input.thumbnailId) await this.readyFile(userId, input.thumbnailId, "image");

    for (const platform of platformIds) {
      const problem = input[platform] && videoProblem(platform, video);
      if (problem) throw new AppError("invalid", problem);
    }

    const id = postId ?? crypto.randomUUID();
    await this.posts.save(userId, id, input);

    const unused = [before?.videoId, before?.thumbnailId].filter(
      (fileId): fileId is string => !!fileId && fileId !== input.videoId && fileId !== input.thumbnailId,
    );
    const files = await Promise.all(unused.map((fileId) => this.media.find(userId, fileId)));
    await this.deleteMedia.remove(files.filter((file) => file !== undefined));

    return { id };
  }

  private async readyFile(userId: string, id: string, kind: "video" | "image") {
    const file = await this.media.find(userId, id);
    if (!file || file.kind !== kind) throw new AppError("invalid", `This ${kind} no longer exists. Please choose it again.`);
    if (file.status !== "ready") throw new AppError("invalid", `Wait until the ${kind} has finished uploading.`);
    return file;
  }
}
