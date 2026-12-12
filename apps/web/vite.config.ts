import { cloudflare } from "@cloudflare/vite-plugin";
import { reactRouter } from "@react-router/dev/vite";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";

export default defineConfig(({ command }) => ({
  plugins: [
    cloudflare({
      viteEnvironment: { name: "ssr" },
      // In dev, run the API Worker alongside this one, sharing its local D1 database.
      auxiliaryWorkers: command === "serve" ? [{ configPath: "../api/wrangler.jsonc" }] : [],
      persistState: { path: "../api/.wrangler/state" },
    }),
    tailwindcss(),
    reactRouter(),
  ],
}));
