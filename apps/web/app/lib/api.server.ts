import type { Health } from "@expense/shared";
import { env } from "cloudflare:workers";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  // The host is ignored: a service binding calls the API Worker directly.
  const response = await env.API.fetch(`http://api${path}`, init);
  if (!response.ok) throw new Response("API request failed", { status: response.status });
  return response.json<T>();
}

export const api = {
  health: () => request<Health>("/health"),
};
