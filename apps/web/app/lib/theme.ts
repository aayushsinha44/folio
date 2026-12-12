import { useFetcher, useRouteLoaderData } from "react-router";

export const themes = ["light", "dark", "auto"] as const;
export type Theme = (typeof themes)[number];

/** The theme this browser uses, and a way to change it. "auto" follows the device. */
export function useTheme() {
  const saved = useRouteLoaderData<{ theme: Theme }>("root")?.theme ?? "auto";
  const fetcher = useFetcher({ key: "theme" });
  // While it is being saved, the new choice already applies.
  const theme = (fetcher.formData?.get("theme") as Theme | null | undefined) ?? saved;

  const setTheme = (theme: Theme) => fetcher.submit({ theme }, { method: "post", action: "/theme" });

  return { theme, setTheme };
}
