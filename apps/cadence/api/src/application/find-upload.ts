import { AppError } from "@foundry/api";
import type { MediaRepository, StoredMedia } from "./ports/media-repository";

/** The user's own file that is still being sent. */
export async function findUpload(media: MediaRepository, userId: string, id: string) {
  const found = await media.find(userId, id);
  if (!found) throw new AppError("not_found", "This upload no longer exists. Please choose the file again.");
  if (!found.uploadId) throw new AppError("conflict", "This file is already uploaded.");
  return found as StoredMedia & { uploadId: string };
}
