type Props = { label: string; ratio: number; color: string };

/** How much of a limit is used. The bar is full once the limit is reached. */
export function Meter({ label, ratio, color }: Props) {
  const percent = Math.round(ratio * 100);

  return (
    <div
      role="meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.min(percent, 100)}
      aria-valuetext={`${percent}% used`}
      className="h-2 overflow-hidden rounded-full bg-subtle"
    >
      <div
        className="h-full rounded-full"
        style={{ width: `${Math.min(percent, 100)}%`, backgroundColor: color }}
      />
    </div>
  );
}
