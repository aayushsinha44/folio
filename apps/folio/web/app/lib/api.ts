import { data, redirect } from "react-router";
import { books } from "./book-cache";

type Options = { method?: string; body?: object };

/** Calls the API, as whoever the browser's cookie says. Sends a POST when there is a body. */
export async function callApi(path: string, { method = "", body }: Options = {}) {
  method ||= body ? "POST" : "GET";
  const response = await fetch(path, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body && JSON.stringify(body),
  });
  // Anything that was changed may be part of a book.
  if (method !== "GET") books.clear();
  return response;
}

export const messageFrom = async (response: Response) =>
  (await response.json<{ message?: string }>()).message ?? "Something went wrong. Please try again.";

/** Loads data for a page. A failure shows the error page, or the sign-in page if the session is over. */
export async function load<T>(path: string) {
  const response = await callApi(path);
  if (response.status === 401) throw redirect("/sign-in");
  if (!response.ok) throw data(await messageFrom(response), { status: response.status });
  return response.json<T>();
}

/** Makes a change and returns the answer, or a message to show next to the form. */
export async function change<T>(path: string, options: Options) {
  const response = await callApi(path, options);
  return response.ok
    ? { data: await response.json<T>(), error: undefined }
    : { data: undefined, error: await messageFrom(response) };
}

/** Makes a change that has no answer. A failure returns a message to show next to the form. */
export async function send(path: string, options: Options) {
  const response = await callApi(path, options);
  return response.ok ? undefined : { error: await messageFrom(response) };
}
