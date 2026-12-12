import {
  Combobox,
  ComboboxInput,
  ComboboxOption,
  ComboboxOptions,
  Field,
  Label,
} from "@headlessui/react";
import { type ReactNode, useState } from "react";
import { controlClass } from "./field";

type Props = {
  label: string;
  name: string;
  options: string[];
  defaultValue?: string[];
  /** Lets the user pick several. Each one is sent under the same name. */
  multiple?: boolean;
};

const same = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();

/** A text box that narrows down existing options, and offers to create what was typed. */
export function CreatableField({ label, name, options, defaultValue = [], multiple = false }: Props) {
  const [selected, setSelected] = useState(defaultValue);
  const [query, setQuery] = useState("");

  const typed = query.trim();
  const isTaken = (option: string) => multiple && selected.some((value) => same(value, option));
  const matches = options.filter(
    (option) => option.toLowerCase().includes(typed.toLowerCase()) && !isTaken(option),
  );
  const isNew = typed !== "" && ![...options, ...selected].some((value) => same(value, typed));

  const choose = (value: string | null) => {
    if (!value) return;
    setSelected(multiple ? [...selected, value] : [value]);
    setQuery("");
  };

  return (
    <Field className="space-y-1">
      <Label className="text-sm font-medium">{label}</Label>
      {multiple && (
        <Chips values={selected} onRemove={(value) => setSelected(selected.filter((v) => v !== value))} />
      )}
      <Combobox value={multiple ? null : (selected[0] ?? null)} onChange={choose} immediate>
        <div className="relative">
          <ComboboxInput
            className={`${controlClass} text-sm`}
            autoComplete="off"
            placeholder="Type to search or create"
            displayValue={(value: string | null) => value ?? ""}
            onChange={(event) => setQuery(event.target.value)}
          />
          <ComboboxOptions className="absolute z-10 mt-1 max-h-60 w-full overflow-auto rounded-lg border border-stone-200 bg-white py-1 shadow-lg empty:hidden">
            {matches.map((option) => (
              <Option key={option} value={option}>
                {option}
              </Option>
            ))}
            {isNew && <Option value={typed}>Create “{typed}”</Option>}
          </ComboboxOptions>
        </div>
      </Combobox>
      {selected.map((value) => (
        <input key={value} type="hidden" name={name} value={value} />
      ))}
    </Field>
  );
}

function Option({ value, children }: { value: string; children: ReactNode }) {
  return (
    <ComboboxOption value={value} className="cursor-pointer px-3 py-2 text-sm data-focus:bg-stone-100">
      {children}
    </ComboboxOption>
  );
}

function Chips({ values, onRemove }: { values: string[]; onRemove: (value: string) => void }) {
  if (values.length === 0) return null;

  return (
    <ul className="flex flex-wrap gap-2 py-1">
      {values.map((value) => (
        <li key={value} className="flex items-center gap-1 rounded-full bg-stone-100 pl-3 text-sm">
          {value}
          <button
            type="button"
            aria-label={`Remove ${value}`}
            className="px-2 py-1 text-stone-600 hover:text-stone-900"
            onClick={() => onRemove(value)}
          >
            ×
          </button>
        </li>
      ))}
    </ul>
  );
}
