import type { ReactNode } from "react";

const tones = {
  brand: "bg-brand-soft text-brand-ink",
  neutral: "bg-subtle text-ink",
  danger: "bg-danger-soft text-danger-ink",
};

/** A small label. `dot` adds a coloured dot, such as the colour a person has in charts. */
export function Chip({
  tone = "neutral",
  dot,
  children,
}: {
  tone?: keyof typeof tones;
  dot?: string;
  children: ReactNode;
}) {
  return (
    <span
      className={`inline-flex max-w-40 items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${tones[tone]}`}
    >
      {dot && <span className="size-2 shrink-0 rounded-full" style={{ backgroundColor: dot }} />}
      <span className="truncate">{children}</span>
    </span>
  );
}
