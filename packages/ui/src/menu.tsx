import { Menu as HeadlessMenu, MenuButton, MenuItem, MenuItems } from "@headlessui/react";
import type { ReactElement, ReactNode } from "react";

type Props = { label: string; trigger: ReactNode; header?: ReactNode; children: ReactNode };

/** A button that opens a list of actions. */
export function Menu({ label, trigger, header, children }: Props) {
  return (
    <HeadlessMenu>
      <MenuButton
        aria-label={label}
        className="flex cursor-pointer items-center gap-1.5 rounded-full p-0.5 pr-2 transition-colors hover:bg-subtle focus-visible:outline-2 focus-visible:outline-brand"
      >
        {trigger}
      </MenuButton>
      <MenuItems
        transition
        anchor={{ to: "bottom end", gap: 8 }}
        className="z-10 w-64 rounded-xl border border-line bg-surface p-1.5 text-ink shadow-lg transition duration-100 focus:outline-none data-closed:scale-95 data-closed:opacity-0"
      >
        {header && <div className="mb-1.5 border-b border-line px-3 py-2">{header}</div>}
        {children}
      </MenuItems>
    </HeadlessMenu>
  );
}

const itemClass =
  "flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm data-focus:bg-subtle";

/** Wraps one link or button. */
export function MenuAction({ children }: { children: (className: string) => ReactElement }) {
  return <MenuItem>{children(itemClass)}</MenuItem>;
}

type ChoicesProps<T extends string> = {
  label: string;
  options: readonly { value: T; label: string; icon: ReactNode }[];
  value: T;
  onChange: (value: T) => void;
};

/** A few options side by side, with one in use. The menu stays open, so the change can be seen. */
export function MenuChoices<T extends string>({ label, options, value, onChange }: ChoicesProps<T>) {
  return (
    <div role="group" aria-label={label} className="my-1.5 grid auto-cols-fr grid-flow-col gap-1 rounded-lg bg-subtle p-1">
      {options.map((option) => (
        <MenuItem key={option.value}>
          <button
            type="button"
            role="menuitemradio"
            aria-checked={option.value === value}
            onClick={(event) => {
              event.preventDefault();
              onChange(option.value);
            }}
            className="flex cursor-pointer items-center justify-center gap-1.5 rounded-md py-1.5 text-xs font-medium text-muted data-focus:text-ink aria-checked:bg-surface aria-checked:text-ink aria-checked:shadow-sm [&>svg]:size-4"
          >
            {option.icon}
            {option.label}
          </button>
        </MenuItem>
      ))}
    </div>
  );
}
