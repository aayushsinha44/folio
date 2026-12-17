type Options = { method?: string; body?: object };

const fallback = "Something went wrong. Please try again.";

/** Calls the API, as whoever the browser's cookie says. Sends a POST when there is a body. */
export const callApi = (path: string, { method, body }: Options = {}) =>
  fetch(path, {
    method: method ?? (body ? "POST" : "GET"),
    headers: { "Content-Type": "application/json" },
    body: body && JSON.stringify(body),
  });

/** Makes a change and returns the answer, or a message to show next to the form. */
export async function change<T>(path: string, options: Options) {
  const response = await callApi(path, options);
  if (response.ok) return { data: await response.json<T>(), error: undefined };
  const { message } = await response.json<{ message?: string }>().catch(() => ({ message: undefined }));
  return { data: undefined, error: message ?? fallback };
}
