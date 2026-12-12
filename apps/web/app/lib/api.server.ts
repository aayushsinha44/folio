import type { Book, NewBook } from "@expense/shared";
import { env } from "cloudflare:workers";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  // The host is ignored: a service binding calls the API Worker directly.
  const response = await env.API.fetch(`http://api${path}`, init);
  if (!response.ok) throw new Response("API request failed", { status: response.status });
  return response.json<T>();
}

const post = <T>(path: string, body: unknown) =>
  request<T>(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

export const api = {
  hello: () => request<{ message: string }>("/hello"),
  listBooks: () => request<Book[]>("/books"),
  createBook: (book: NewBook) => post<Book>("/books", book),
};
