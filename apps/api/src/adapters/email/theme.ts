import { pixelBasedPreset } from "react-email";

/**
 * The colours of packages/ui/src/theme.css, because email apps do not support CSS variables.
 * Give each element its dark colour too, such as "bg-canvas dark:bg-night-canvas".
 */
export const theme = {
  presets: [pixelBasedPreset],
  theme: {
    extend: {
      colors: {
        canvas: "#f8f8fb",
        surface: "#ffffff",
        subtle: "#f3f3f7",
        line: "#e6e6ed",
        ink: "#17171c",
        muted: "#5d5d6b",
        brand: "#4f46e5",
        "brand-ink": "#4338ca",
        "danger-ink": "#a31616",
        night: {
          canvas: "#0e0e13",
          surface: "#18181f",
          subtle: "#23232c",
          line: "#2c2c37",
          ink: "#f2f2f5",
          muted: "#a3a3b2",
          "brand-ink": "#a5b4fc",
          "danger-ink": "#fca5a5",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "-apple-system", "Segoe UI", "Roboto", "Helvetica", "Arial", "sans-serif"],
      },
    },
  },
};
