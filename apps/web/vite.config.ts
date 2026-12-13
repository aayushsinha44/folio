import { reactRouter } from "@react-router/dev/vite";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [tailwindcss(), reactRouter()],
  // In production the web Worker passes these on to the API Worker.
  server: { proxy: { "/api": { target: "http://localhost:8787" } } },
});
