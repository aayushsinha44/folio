import type { VideoInfo } from "@cadence/shared";

/** Reads a video's length and size in the browser. Fails for a file the browser cannot play. */
export function readVideo(file: File) {
  return new Promise<VideoInfo & { url: string }>((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const video = document.createElement("video");
    video.preload = "metadata";
    video.onloadedmetadata = () =>
      resolve({ url, durationMs: Math.round(video.duration * 1000), width: video.videoWidth, height: video.videoHeight });
    video.onerror = () => reject(new Error("This video cannot be played in your browser. Use an MP4 or MOV file."));
    video.src = url;
  });
}

/** The longest side of a thumbnail. Both platforms show 1080 by 1920 at most. */
const MAX_SIDE = 1920;

/** Draws a picture as a JPEG, which is what Instagram takes for a cover. */
function toJpeg(source: CanvasImageSource, width: number, height: number) {
  const scale = Math.min(1, MAX_SIDE / Math.max(width, height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  canvas.getContext("2d")?.drawImage(source, 0, 0, canvas.width, canvas.height);
  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("The picture could not be made."))), "image/jpeg", 0.9),
  );
}

/** The frame the video is showing now. */
export const frameOf = (video: HTMLVideoElement) => toJpeg(video, video.videoWidth, video.videoHeight);

/** Any image the browser can show, as a JPEG. */
export async function imageAsJpeg(file: File) {
  const image = await createImageBitmap(file).catch(() => {
    throw new Error("This image cannot be opened. Use a JPEG or PNG file.");
  });
  return toJpeg(image, image.width, image.height);
}
