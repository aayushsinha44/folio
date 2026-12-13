export type Theme = "light" | "dark";

const KEY = "theme";

/** Runs in <head>, so a chosen theme applies before anything is painted. Without one, the device decides. */
export const themeScript = `const t = localStorage.getItem("${KEY}"); if (t) document.documentElement.dataset.theme = t;`;

/** Switches to the other theme. Going back to the device's own theme follows the device again. */
export function toggleTheme() {
  const root = document.documentElement;
  const device: Theme = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  const next: Theme = (root.dataset.theme ?? device) === "dark" ? "light" : "dark";

  if (next === device) {
    delete root.dataset.theme;
    localStorage.removeItem(KEY);
  } else {
    root.dataset.theme = next;
    localStorage.setItem(KEY, next);
  }
}
