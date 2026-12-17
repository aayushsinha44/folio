import { type FieldText, hintClass, LabelText } from "./field";

type Props = FieldText & {
  name: string;
  options: readonly { value: string; label: string }[];
  /** Nothing is chosen until the user picks, so that a question is really answered. */
  defaultValue?: string;
  required?: boolean;
};

/** One answer out of a few, shown side by side, such as Yes or No. */
export function ChoiceField({ label, hint, icon, name, options, defaultValue, required }: Props) {
  return (
    <fieldset className="space-y-2">
      <legend className="mb-1.5">
        <LabelText label={label} icon={icon} />
      </legend>
      <div className="flex flex-wrap gap-2">
        {options.map(({ value, label }) => (
          <label key={value} className="cursor-pointer">
            <input
              type="radio"
              name={name}
              value={value}
              defaultChecked={defaultValue === value}
              required={required}
              className="peer sr-only"
            />
            <span className="inline-flex h-10 items-center rounded-full border border-line-strong px-4 text-sm font-medium text-muted peer-checked:border-brand peer-checked:bg-brand-soft peer-checked:text-brand-ink peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand">
              {label}
            </span>
          </label>
        ))}
      </div>
      {hint && <p className={hintClass}>{hint}</p>}
    </fieldset>
  );
}
