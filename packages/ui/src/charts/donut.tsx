import type { ReactNode } from "react";
import type { Part } from "./split-bar";

const GAP = 1;

type Props = { parts: Part[]; format: (value: number) => string; children: ReactNode };

/** A ring split into parts of one whole, for a few parts only. `children` goes in the middle. */
export function Donut({ parts, format, children }: Props) {
  const shown = parts.filter(({ value }) => value > 0);
  const total = shown.reduce((sum, { value }) => sum + value, 0);
  const gap = shown.length > 1 ? GAP : 0;
  let start = 0;

  return (
    <div className="relative mx-auto size-52 shrink-0">
      <svg viewBox="0 0 100 100" className="-rotate-90">
        {shown.map(({ id, name, value, color }) => {
          const share = (value / total) * 100;
          const offset = -start;
          start += share;

          return (
            <circle
              key={id}
              role="img"
              aria-label={`${name}: ${format(value)}`}
              cx="50"
              cy="50"
              r="42"
              fill="none"
              stroke={color}
              strokeWidth="12"
              pathLength="100"
              strokeDasharray={`${Math.max(share - gap, 0.5)} 100`}
              strokeDashoffset={offset}
              className="transition-opacity hover:opacity-80"
            >
              <title>{`${name}: ${format(value)}`}</title>
            </circle>
          );
        })}
      </svg>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
        {children}
      </div>
    </div>
  );
}
