import type { Config } from "@react-router/dev/config";

export default {
  ssr: true,
  // The browser knows every route from the start, so opening one never waits to look it up.
  routeDiscovery: { mode: "initial" },
} satisfies Config;
