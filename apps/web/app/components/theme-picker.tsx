import { MenuChoices } from "@folio/ui";
import { Moon, Sun, SunMoon } from "lucide-react";
import { useTheme } from "../lib/theme";

const options = [
  { value: "light", label: "Light", icon: <Sun /> },
  { value: "dark", label: "Dark", icon: <Moon /> },
  { value: "auto", label: "Auto", icon: <SunMoon /> },
] as const;

/** Light, dark, or whatever the device uses. */
export function ThemePicker() {
  const { theme, setTheme } = useTheme();
  return <MenuChoices label="Theme" options={options} value={theme} onChange={setTheme} />;
}
