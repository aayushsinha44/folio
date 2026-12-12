import type { ComponentProps } from "react";

const control = "mt-1 block w-full rounded-lg border border-stone-300 bg-white px-3 py-2 focus:outline-2 focus:outline-brand";

export function TextField({ label, ...props }: ComponentProps<"input"> & { label: string }) {
  return (
    <label className="block text-sm font-medium">
      {label}
      <input className={control} {...props} />
    </label>
  );
}

export function SelectField({
  label,
  options,
  ...props
}: ComponentProps<"select"> & { label: string; options: readonly string[] }) {
  return (
    <label className="block text-sm font-medium">
      {label}
      <select className={control} {...props}>
        {options.map((option) => (
          <option key={option}>{option}</option>
        ))}
      </select>
    </label>
  );
}
