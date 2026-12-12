import { Moon, Sun } from "lucide-react";
import { useTheme } from "../lib/theme";

/** Switches between light and dark. CSS moves the knob, so it is right before the page is interactive. */
export function ThemeToggle() {
  const { toggle } = useTheme();

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Switch between light and dark mode"
      className="relative flex h-8 w-15 shrink-0 cursor-pointer items-center justify-between rounded-full border border-line-strong bg-subtle px-1.5 text-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand [&>svg]:relative [&>svg]:size-4"
    >
      <span className="absolute left-0.5 size-6.5 rounded-full bg-surface shadow-sm transition-transform dark:translate-x-7" />
      <Sun className="text-ink dark:text-muted" />
      <Moon className="dark:text-ink" />
    </button>
  );
}
