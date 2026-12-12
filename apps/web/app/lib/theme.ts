import { useFetcher, useRouteLoaderData } from "react-router";

export type Theme = "light" | "dark";

export const toTheme = (value: unknown): Theme | undefined =>
  value === "light" || value === "dark" ? value : undefined;

const deviceTheme = (): Theme => (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");

/** The theme chosen in this browser, if any. Without one, the device decides. */
export function useTheme() {
  const saved = useRouteLoaderData<{ theme?: Theme }>("root")?.theme;
  const fetcher = useFetcher({ key: "theme" });
  // While it is being saved, the new choice already applies.
  const chosen = fetcher.formData ? toTheme(fetcher.formData.get("theme")) : saved;

  /** Switches to the other theme. Going back to the device's own theme follows the device again. */
  const toggle = () => {
    const device = deviceTheme();
    const next = (chosen ?? device) === "dark" ? "light" : "dark";
    fetcher.submit({ theme: next === device ? "" : next }, { method: "post", action: "/theme" });
  };

  return { chosen, toggle };
}
