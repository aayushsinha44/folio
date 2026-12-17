import type { PlatformId } from "@cadence/shared";
import { useId } from "react";

type Props = { platform: PlatformId; className?: string };

/**
 * Each platform's logo as its app icon looks, in its own colours, which the design's colour names do not
 * cover: YouTube's red box with a white play button, and Instagram's gradient square with a white camera.
 */
export function PlatformLogo({ platform, className = "size-4" }: Props) {
  const gradient = useId();

  if (platform === "youtube") {
    return (
      <svg viewBox="0 0 24 24" className={`shrink-0 ${className}`} aria-hidden>
        <rect x="1" y="4.5" width="22" height="15" rx="4.5" fill="#ff0000" />
        <path d="M9.75 8.6v6.8L15.6 12z" fill="#fff" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className={`shrink-0 ${className}`} aria-hidden>
      <defs>
        <radialGradient id={gradient} cx="0.3" cy="1.07" r="1.5">
          <stop offset="0" stopColor="#fdf497" />
          <stop offset="0.08" stopColor="#fdf497" />
          <stop offset="0.45" stopColor="#fd5949" />
          <stop offset="0.6" stopColor="#d6249f" />
          <stop offset="0.9" stopColor="#285aeb" />
        </radialGradient>
      </defs>
      <rect x="1.5" y="1.5" width="21" height="21" rx="6" fill={`url(#${gradient})`} />
      <rect x="6.2" y="6.2" width="11.6" height="11.6" rx="3.5" fill="none" stroke="#fff" strokeWidth="1.6" />
      <circle cx="12" cy="12" r="2.8" fill="none" stroke="#fff" strokeWidth="1.6" />
      <circle cx="15.5" cy="8.5" r="0.85" fill="#fff" />
    </svg>
  );
}
