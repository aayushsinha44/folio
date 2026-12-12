import { Emoji } from "./emoji";

/** A short message at the top of the window, for good news. It never takes a click. */
export function Flash({ emoji, text }: { emoji: string; text: string }) {
  return (
    <div
      role="status"
      className="pointer-events-none fixed inset-x-0 top-20 z-30 flex justify-center px-4 motion-safe:animate-pop"
    >
      <p className="flex max-w-full items-center gap-2 rounded-full border border-line bg-surface px-4 py-2 text-sm font-medium shadow-lg">
        <Emoji>{emoji}</Emoji>
        <span className="truncate">{text}</span>
      </p>
    </div>
  );
}
