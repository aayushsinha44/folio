import type { PlatformId } from "@cadence/shared";

type Props = { platform: PlatformId; className?: string };

/**
 * Each platform's logo, in its colour, to tell at a glance where a post goes. YouTube's play button is the
 * shape from Simple Icons, which is free to use. Instagram's is its camera outline.
 */
export function PlatformLogo({ platform, className = "size-4" }: Props) {
  if (platform === "youtube") {
    return (
      <svg viewBox="0 0 24 24" className={`shrink-0 text-youtube ${className}`} aria-hidden fill="currentColor">
        <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className={`shrink-0 text-instagram ${className}`} aria-hidden fill="none" stroke="currentColor" strokeWidth={2.2}>
      <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
      <circle cx="12" cy="12" r="4.3" />
      <circle cx="17.4" cy="6.6" r="1.1" fill="currentColor" stroke="none" />
    </svg>
  );
}
