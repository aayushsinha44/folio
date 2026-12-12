import type { ComponentProps, ReactNode } from "react";

export const controlClass =
  "block w-full rounded-lg border border-stone-300 bg-white px-3 py-2 font-normal focus:outline-2 focus:outline-brand";

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block space-y-1 text-sm font-medium">
      <span>{label}</span>
      {children}
    </label>
  );
}

export function TextField({ label, ...props }: ComponentProps<"input"> & { label: string }) {
  return (
    <Field label={label}>
      <input className={controlClass} {...props} />
    </Field>
  );
}

type Option = { value: string; label: string };
type SelectProps = ComponentProps<"select"> & { label: string; options: readonly Option[] };

export function SelectField({ label, options, ...props }: SelectProps) {
  return (
    <Field label={label}>
      <select className={controlClass} {...props}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </Field>
  );
}
