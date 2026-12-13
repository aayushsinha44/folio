import { afterAll, beforeAll, beforeEach, expect, test } from "vitest";
import { createClient } from "./client";

let client: Awaited<ReturnType<typeof createClient>>;
let asha: Awaited<ReturnType<typeof client.signUp>>;

beforeAll(async () => {
  client = await createClient();
});
beforeEach(() => {
  client.requests.length = 0;
  client.events.length = 0;
});
afterAll(() => client.dispose());

const events = () => client.events.map(({ blobs, doubles }) => [blobs?.[0], doubles?.[0]]);

test("sign-ups, books and expenses are counted", async () => {
  asha = await client.signUp("Asha");
  const book = { name: "Home", currency: "INR", period: "monthly", budget: null };
  const { id } = await (await asha("/api/books", { body: book })).json<{ id: string }>();
  const { personId } = await (await asha(`/api/books/${id}`)).json<{ personId: string }>();

  const expense = { name: "Rice", amount: 100, category: "Food", tags: [], date: "2026-12-01" };
  const url = `/api/books/${id}/expenses`;
  const added = await asha(url, { body: { ...expense, paidBy: personId } });
  const { id: expenseId } = await added.json<{ id: string }>();
  // A change is not a new expense.
  await asha(`${url}/${expenseId}`, { method: "PUT", body: { ...expense, paidBy: personId } });
  const imported = ["Tea", "Milk"].map((name) => ({ ...expense, name, paidBy: "Asha" }));
  expect((await asha(`/api/books/${id}/import/expenses`, { body: { expenses: imported } })).ok).toBe(true);

  expect(events()).toEqual([
    ["signup", 1],
    ["book_created", 1],
    ["expense_added", 1],
    ["expense_added", 2],
  ]);
});

test("requests are recorded by route, without ids", async () => {
  await asha("/api/books/some-id/expenses/other-id");
  await client.request("/api/me");

  expect(client.requests.map(({ blobs, doubles }) => [...(blobs ?? []), doubles?.[0]])).toEqual([
    ["GET", "/api/books/:bookId/expenses/:expenseId", 404],
    ["GET", "/api/me", 401],
  ]);
  expect(client.requests[0]?.doubles?.[1]).toBeGreaterThan(0);
});

test("a request that breaks is recorded as a 500", async () => {
  const { DB } = client.env;
  Object.assign(client.env, { DB: undefined });
  await asha("/api/books");
  Object.assign(client.env, { DB });

  expect(client.requests.map(({ doubles }) => doubles?.[0])).toEqual([500]);
});
