import {
  Combobox,
  ComboboxInput,
  ComboboxOption,
  ComboboxOptions,
  Description,
  Field,
  Label,
} from "@headlessui/react";
import { Plus, X } from "lucide-react";
import { type ChangeEvent, type ClipboardEvent, type ReactNode, useRef, useState } from "react";
import { controlClass, type FieldText, hintClass, LabelText } from "./field";

type Props = FieldText & {
  name: string;
  options: string[];
  defaultValue?: string[];
  /** Lets the user pick several. Each one is sent under the same name. */
  multiple?: boolean;
};

const isTouch = () => matchMedia("(pointer: coarse)").matches;

const same = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();

/** A text box that narrows down existing options, and offers to create what was typed. */
export function CreatableField({
  label,
  hint,
  icon,
  name,
  options,
  defaultValue = [],
  multiple = false,
}: Props) {
  const [selected, setSelected] = useState(defaultValue);
  const [query, setQuery] = useState("");
  const input = useRef<HTMLInputElement>(null);

  const typed = query.trim();
  const isTaken = (option: string) => multiple && selected.some((value) => same(value, option));
  const matches = options.filter(
    (option) => option.toLowerCase().includes(typed.toLowerCase()) && !isTaken(option),
  );
  const isNew = typed !== "" && ![...options, ...selected].some((value) => same(value, typed));

  /** Adds several at once, such as "a, b, c" typed or pasted, skipping blanks and ones already chosen. */
  const addAll = (values: string[]) => {
    const next = [...selected];
    for (const typedValue of values.map((value) => value.trim()).filter(Boolean)) {
      const value = options.find((option) => same(option, typedValue)) ?? typedValue;
      if (!next.some((chosen) => same(chosen, value))) next.push(value);
    }
    setSelected(next);
  };

  /** With `multiple`, a comma ends a value: what comes before it is added, and the rest stays in the box. */
  const type = (event: ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;
    if (!multiple || !value.includes(",")) return setQuery(value);
    const parts = value.split(",");
    const rest = (parts.pop() ?? "").trimStart();
    addAll(parts);
    event.target.value = rest;
    setQuery(rest);
  };

  /** Pasting "a, b, c" adds all three. */
  const paste = (event: ClipboardEvent<HTMLInputElement>) => {
    const text = event.clipboardData.getData("text");
    if (!multiple || !text.includes(",")) return;
    event.preventDefault();
    addAll(text.split(","));
    event.currentTarget.value = "";
    setQuery("");
  };

  const choose = (value: string | null) => {
    if (!value) return;
    setSelected(multiple ? [...selected, value] : [value]);
    setQuery("");
    // Puts the keyboard of a phone away. Tapping the box brings it back.
    if (isTouch()) input.current?.blur();
  };

  return (
    <Field className="space-y-1.5">
      <Label className="block">
        <LabelText label={label} icon={icon} />
      </Label>
      {multiple && (
        <Chips values={selected} onRemove={(value) => setSelected(selected.filter((v) => v !== value))} />
      )}
      <Combobox value={multiple ? null : (selected[0] ?? null)} onChange={choose} immediate>
        <div className="relative">
          <ComboboxInput
            ref={input}
            className={controlClass}
            autoComplete="off"
            placeholder={multiple ? "Separate with commas" : "Type to search or create"}
            displayValue={(value: string | null) => value ?? ""}
            onChange={type}
            onPaste={paste}
          />
          {/* Not modal, or the page could not be scrolled while the list is open. */}
          <ComboboxOptions
            modal={false}
            className="absolute z-10 mt-1 max-h-60 w-full overflow-auto rounded-lg border border-line bg-surface p-1 shadow-lg empty:hidden"
          >
            {matches.map((option) => (
              <Option key={option} value={option}>
                {option}
              </Option>
            ))}
            {isNew && (
              <Option value={typed}>
                <Plus className="size-4 text-brand-ink" />
                Create “{typed}”
              </Option>
            )}
          </ComboboxOptions>
        </div>
      </Combobox>
      {hint && <Description className={hintClass}>{hint}</Description>}
      {selected.map((value) => (
        <input key={value} type="hidden" name={name} value={value} />
      ))}
    </Field>
  );
}

function Option({ value, children }: { value: string; children: ReactNode }) {
  return (
    <ComboboxOption value={value} className="flex cursor-pointer items-center gap-2 rounded-md px-3 py-2 text-sm data-focus:bg-subtle">
      {children}
    </ComboboxOption>
  );
}

function Chips({ values, onRemove }: { values: string[]; onRemove: (value: string) => void }) {
  if (values.length === 0) return null;

  return (
    <ul className="flex flex-wrap gap-2 py-1">
      {values.map((value) => (
        <li key={value} className="flex items-center gap-1 rounded-full bg-subtle pl-3 text-sm">
          {value}
          <button
            type="button"
            aria-label={`Remove ${value}`}
            className="px-2 py-1 text-muted hover:text-ink"
            onClick={() => onRemove(value)}
          >
            <X className="size-3.5" />
          </button>
        </li>
      ))}
    </ul>
  );
}
