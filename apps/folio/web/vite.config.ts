import { reactRouter } from "@react-router/dev/vite";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [tailwindcss(), reactRouter()],
  environments: {
    client: {
      build: {
        // One JS file for the whole app, instead of one for each piece of shared code.
        rolldownOptions: { output: { codeSplitting: { groups: [{ name: "app" }] } } },
      },
    },
  },
  // In production the web Worker passes these on to the API Worker.
  server: { proxy: { "/api": { target: "http://localhost:8787" } } },
});
