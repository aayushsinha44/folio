import type { Media, NewUpload, VideoInfo } from "@cadence/shared";

export type StoredMedia = Media & { userId: string; key: string; uploadId: string | null };

export interface MediaRepository {
  create(media: NewUpload & { id: string; userId: string; key: string; uploadId: string }): Promise<void>;
  /** Only the user's own. */
  find(userId: string, id: string): Promise<StoredMedia | undefined>;
  markReady(id: string, video?: VideoInfo): Promise<void>;
  delete(ids: string[]): Promise<void>;
}
