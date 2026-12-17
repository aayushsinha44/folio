import { redirect } from "react-router";
import { callApi, change } from "./api";

export type User = { id: string; name: string; email: string; emailVerified: boolean; image: string | null };

export async function getUser() {
  const response = await callApi("/api/me");
  if (response.status === 401) return null;
  if (!response.ok) throw new Response("Could not load your account", { status: 502 });
  return response.json<User>();
}

/** Runs an auth request. On success, goes to the page it names, or to `next`. */
export async function authenticate(path: string, body: object, next = "/home") {
  const { data, error } = await change<{ url?: string }>(`/api/auth/${path}`, { body });
  return data ? redirect(data.url ?? next) : { error };
}
