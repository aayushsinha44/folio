import { type ComponentProps, type ReactNode, useId } from "react";

export const controlClass =
  "block h-10 w-full rounded-lg border border-line-strong bg-surface px-3 text-base font-normal shadow-xs placeholder:text-muted focus:border-brand focus:outline-2 focus:-outline-offset-1 focus:outline-brand disabled:bg-subtle disabled:text-muted sm:text-sm";

/** What every form field has. `hint` explains what the field means. */
export type FieldText = { label: string; hint?: ReactNode; icon?: ReactNode };

export function LabelText({ label, icon }: FieldText) {
  return (
    <span className="flex items-center gap-1.5 text-sm font-medium [&>svg]:size-4 [&>svg]:text-muted">
      {icon}
      {label}
    </span>
  );
}

export const hintClass = "block text-xs text-pretty text-muted";

function useHint(hint: ReactNode) {
  const id = useId();
  return {
    describedBy: hint ? id : undefined,
    hintText: hint && (
      <span id={id} className={hintClass}>
        {hint}
      </span>
    ),
  };
}

export function TextField({ label, hint, icon, ...props }: ComponentProps<"input"> & FieldText) {
  const { describedBy, hintText } = useHint(hint);

  return (
    <div className="space-y-1.5">
      <label className="block space-y-1.5">
        <LabelText label={label} icon={icon} />
        <input className={controlClass} aria-describedby={describedBy} {...props} />
      </label>
      {hintText}
    </div>
  );
}

type Option = { value: string; label: string };
type SelectProps = ComponentProps<"select"> & FieldText & { options: readonly Option[] };

export function SelectField({ label, hint, icon, options, ...props }: SelectProps) {
  const { describedBy, hintText } = useHint(hint);

  return (
    <div className="space-y-1.5">
      <label className="block space-y-1.5">
        <LabelText label={label} icon={icon} />
        <select className={controlClass} aria-describedby={describedBy} {...props}>
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>
      {hintText}
    </div>
  );
}
