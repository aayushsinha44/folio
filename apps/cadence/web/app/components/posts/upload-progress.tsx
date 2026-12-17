/** How much of a file has been sent. */
export function UploadProgress({ label, ratio }: { label: string; ratio: number }) {
  const percent = Math.round(ratio * 100);

  return (
    <div className="space-y-1.5">
      <div
        role="progressbar"
        aria-label={label}
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
        className="h-2 overflow-hidden rounded-full bg-subtle"
      >
        <div className="h-full rounded-full bg-brand transition-[width]" style={{ width: `${percent}%` }} />
      </div>
      <p className="text-xs text-muted tabular-nums">
        {label}: {percent}%
      </p>
    </div>
  );
}
