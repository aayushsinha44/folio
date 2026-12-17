import type { PlatformId } from "@cadence/shared";

/** Each platform's classes, written out in full so that Tailwind finds them. */
export const platformStyle: Record<PlatformId, { button: string; soft: string; accent: string }> = {
  youtube: {
    button: "bg-youtube-strong text-white shadow-sm hover:bg-youtube-strong/90",
    soft: "bg-youtube-soft text-youtube-ink",
    accent: "accent-youtube-strong",
  },
  instagram: {
    button: "bg-instagram-strong text-white shadow-sm hover:bg-instagram-strong/90",
    soft: "bg-instagram-soft text-instagram-ink",
    accent: "accent-instagram-strong",
  },
};
