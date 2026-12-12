import { env } from "cloudflare:workers";

/** Calls the API as the current user, by passing on their cookies. Sends a POST when there is a body. */
export function callApi(request: Request, path: string, body?: object) {
  const headers = new Headers(request.headers);
  headers.delete("Content-Length");
  headers.set("Content-Type", "application/json");

  return env.API.fetch(new URL(path, request.url), {
    method: body ? "POST" : "GET",
    headers,
    body: body && JSON.stringify(body),
    // The browser must follow redirects itself, or it would never get the cookies sent with them.
    redirect: "manual",
  });
}
