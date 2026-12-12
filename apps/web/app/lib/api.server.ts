import { env } from "cloudflare:workers";
import { data } from "react-router";

type Options = { method?: string; body?: object };

/** Calls the API as the current user, by passing on their cookies. Sends a POST when there is a body. */
export function callApi(request: Request, path: string, { method, body }: Options = {}) {
  const headers = new Headers(request.headers);
  headers.delete("Content-Length");
  headers.set("Content-Type", "application/json");

  return env.API.fetch(new URL(path, request.url), {
    method: method ?? (body ? "POST" : "GET"),
    headers,
    body: body && JSON.stringify(body),
    // The browser must follow redirects itself, or it would never get the cookies sent with them.
    redirect: "manual",
  });
}

const messageFrom = async (response: Response) =>
  (await response.json<{ message?: string }>()).message ?? "Something went wrong. Please try again.";

/** Loads data for a page. A failure shows the error page. */
export async function load<T>(request: Request, path: string, options?: Options) {
  const response = await callApi(request, path, options);
  if (!response.ok) throw data(await messageFrom(response), { status: response.status });
  return response.json<T>();
}

/** Makes a change and returns the answer, or a message to show next to the form. */
export async function change<T>(request: Request, path: string, options: Options) {
  const response = await callApi(request, path, options);
  return response.ok
    ? { data: await response.json<T>(), error: undefined }
    : { data: undefined, error: await messageFrom(response) };
}

/** Makes a change that has no answer. A failure returns a message to show next to the form. */
export async function send(request: Request, path: string, options: Options) {
  const response = await callApi(request, path, options);
  return response.ok ? undefined : { error: await messageFrom(response) };
}
