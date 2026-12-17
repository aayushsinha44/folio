import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: { alias: { "cloudflare:workers": new URL("test/cloudflare-workers.ts", import.meta.url).pathname } },
  test: { setupFiles: ["test/no-network.ts"], server: { deps: { inline: ["@cloudflare/workers-oauth-provider"] } } },
});
