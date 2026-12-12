import type { ComponentProps } from "react";
import { type FieldText, hintClass, LabelText } from "./field";

/** One thing that is on or off. */
export function CheckField({ label, hint, icon, ...props }: ComponentProps<"input"> & FieldText) {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-4">
      <span className="space-y-1">
        <LabelText label={label} icon={icon} />
        <span className={hintClass}>{hint}</span>
      </span>
      <input type="checkbox" className="size-5 shrink-0 accent-brand" {...props} />
    </label>
  );
}

/** A choice that can be combined with others, for use in a group. */
export function CheckPill({ label, ...props }: ComponentProps<"input"> & { label: string }) {
  return (
    <label className="cursor-pointer">
      <input type="checkbox" className="peer sr-only" {...props} />
      <span className="inline-flex h-10 items-center rounded-full border border-line-strong px-4 text-sm font-medium text-muted tabular-nums peer-checked:border-brand peer-checked:bg-brand-soft peer-checked:text-brand-ink peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand">
        {label}
      </span>
    </label>
  );
}
