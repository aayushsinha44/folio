import type { User } from "@expense/shared";
import { redirect } from "react-router";
import { callApi } from "./api.server";

export async function getUser(request: Request) {
  const response = await callApi(request, "/api/me");
  if (response.status === 401) return null;
  if (!response.ok) throw new Response("Could not load your account", { status: 502 });
  return response.json<User>();
}

/** Runs an auth request. On success, passes its cookies to the browser and redirects. */
export async function authenticate(request: Request, path: string, body: object, next = "/home") {
  const response = await callApi(request, `/api/auth/${path}`, { body });
  const { message, url } = await response.json<{ message?: string; url?: string }>();
  if (!response.ok) return { error: message ?? "Something went wrong. Please try again." };

  const headers = new Headers();
  for (const cookie of response.headers.getSetCookie()) headers.append("Set-Cookie", cookie);
  return redirect(url ?? next, { headers });
}
