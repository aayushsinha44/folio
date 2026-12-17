import type { Config } from "@react-router/dev/config";

export default {
  // No server: the page is built to plain HTML, so it shows before any script runs.
  ssr: false,
  prerender: ["/"],
} satisfies Config;
