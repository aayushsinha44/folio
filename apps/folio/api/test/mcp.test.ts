import { afterAll, beforeAll, expect, test } from "vitest";
import { connectAgent } from "./agent";
import { createClient } from "./client";

const client = await createClient();
afterAll(() => client.dispose());

const asha = await client.signUp("Asha");
const ravi = await client.signUp("Ravi");
let agent: Awaited<ReturnType<typeof connectAgent>>;
let raviAgent: Awaited<ReturnType<typeof connectAgent>>;
beforeAll(async () => {
  agent = await connectAgent(client, asha);
  raviAgent = await connectAgent(client, ravi);
});

type Book = { id: string; name: string };
type Person = { id: string; name: string; access: string; inviteToken: string | null };
type Details = { id: string; people: Person[]; budgets: { targetId: string; kind: string; amount: number }[]; categories: string[] };
type Expense = { id: string; name: string; amount: number; category: string; paidBy: string };

test("an agent without a token is told where to sign in", async () => {
  const response = await client.request("/mcp", { body: { jsonrpc: "2.0", id: 1, method: "tools/list" } });
  expect(response.status).toBe(401);
  expect(response.headers.get("WWW-Authenticate")).toContain("resource_metadata=");

  const metadata = await (await client.request("/.well-known/oauth-protected-resource/mcp")).json<{ resource: string }>();
  expect(metadata.resource).toBe("http://localhost/mcp");
});

test("the consent page needs the person signed in", async () => {
  expect((await client.request("/api/oauth/authorize?client_id=x")).status).toBe(401);
});

test("an agent keeps a book: its people, expenses, budgets and report", async () => {
  const created = await agent<Book>("create_book", { name: "Home", currency: "INR", period: "monthly", budget: 500000 });
  expect(created.error).toBe(false);
  const bookId = created.body.id;

  const details = (await agent<Details>("get_book", { bookId })).body;
  const [me] = details.people;
  expect(me).toMatchObject({ name: "Asha", access: "joined" });
  expect(details.budgets).toEqual([expect.objectContaining({ kind: "overall", amount: 500000 })]);

  const added = await agent<Person[]>("add_person", { bookId, name: "Meera" });
  expect(added.body.map((person) => person.name)).toEqual(["Asha", "Meera"]);

  const expense = await agent<Expense>("add_expense", {
    bookId, name: "Groceries", amount: 12550, category: "Food", tags: ["weekly"], paidBy: me!.id, date: "2026-12-10",
  });
  expect(expense.body).toMatchObject({ name: "Groceries", amount: 12550, category: "Food" });
  const expenseId = expense.body.id;

  const changed = await agent<Expense>("update_expense", { bookId, expenseId, amount: 13000 });
  expect(changed.body).toMatchObject({ name: "Groceries", amount: 13000, category: "Food", paidBy: me!.id });

  const list = await agent<{ expenses: Expense[]; count: number; total: number }>("list_expenses", { bookId, category: "Food" });
  expect(list.body).toMatchObject({ count: 1, total: 13000, expenses: [{ id: expenseId }] });

  const budget = await agent<{ targetId: string; kind: string }[]>("set_budget", {
    bookId, budget: { kind: "category", name: "Food", amount: 20000, alertAt: [80, 100] },
  });
  const food = budget.body.find((one) => one.kind === "category")!;
  expect((await agent("delete_budget", { bookId, targetId: food.targetId })).error).toBe(false);

  const report = await agent<{ total: number; byPerson: Record<string, number> }>("get_report", { bookId });
  expect(report.body).toMatchObject({ total: 13000, byPerson: { [me!.id]: 13000 } });

  expect((await agent("delete_expense", { bookId, expenseId })).error).toBe(false);
  expect((await agent<{ count: number }>("list_expenses", { bookId })).body.count).toBe(0);
});

test("an agent refuses a payer who is not in the book, and a rename keeps the rest", async () => {
  const { body: book } = await agent<Book>("create_book", { name: "Trip", currency: "USD", period: "none", budget: null });
  const refused = await agent("add_expense", {
    bookId: book.id, name: "Hotel", amount: 9900, category: "Stay", tags: [], paidBy: "nobody", date: "2026-12-12",
  });
  expect(refused).toEqual({ error: true, body: "Choose someone from this book as the person who paid." });

  const renamed = await agent<{ name: string; period: string }>("update_book", { bookId: book.id, name: "Goa trip" });
  expect(renamed.body).toMatchObject({ name: "Goa trip", period: "none" });
});

test("a person who is not in a book cannot use it, and a member cannot delete it", async () => {
  const { body: book } = await agent<Book>("create_book", { name: "Shared", currency: "INR", period: "none", budget: null });
  expect((await raviAgent("get_book", { bookId: book.id }))).toEqual({ error: true, body: "This book does not exist." });

  const ravisPerson = (await agent<Person[]>("add_person", { bookId: book.id, name: "Ravi" })).body.find(
    (person) => person.name === "Ravi" && person.access !== "joined",
  )!;

  const link = await agent<{ link: string }>("create_invite", { bookId: book.id, personId: ravisPerson.id });
  const token = link.body.link.split("/join/")[1]!;
  expect((await raviAgent("join_book", { token })).error).toBe(false);

  expect((await raviAgent<Book[]>("list_books")).body.map((one) => one.id)).toContain(book.id);
  expect((await raviAgent("delete_book", { bookId: book.id }))).toEqual({
    error: true,
    body: "Only the person who created this book can delete it.",
  });
  expect((await agent("create_invite", { bookId: book.id, personId: ravisPerson.id })).error).toBe(true);
});

test("an agent cannot email an invite until the person has confirmed their email", async () => {
  const { body: book } = await agent<Book>("create_book", { name: "Flat", currency: "INR", period: "none", budget: null });
  const details = (await agent<Details>("get_book", { bookId: book.id })).body;
  const answer = await agent("email_invite", { bookId: book.id, personId: details.people[0]!.id, email: "friend@example.com" });
  expect(answer).toEqual({ error: true, body: "Confirm your own email first, in your profile settings." });
});

test("the person sees their connected agents, and disconnecting one ends its access at once", async () => {
  const ishaan = await client.signUp("Ishaan");
  const ishaansAgent = await connectAgent(client, ishaan);
  expect((await ishaansAgent("list_books")).error).toBe(false);

  const agents = await (await ishaan("/api/agents")).json<{ id: string; name: string }[]>();
  expect(agents).toEqual([expect.objectContaining({ name: "Test agent" })]);

  // Someone else cannot disconnect it.
  expect((await asha(`/api/agents/${agents[0]!.id}`, { method: "DELETE" })).status).toBe(204);
  expect((await ishaansAgent("list_books")).error).toBe(false);

  expect((await ishaan(`/api/agents/${agents[0]!.id}`, { method: "DELETE" })).status).toBe(204);
  expect(await (await ishaan("/api/agents")).json()).toEqual([]);
  await expect(ishaansAgent("list_books")).rejects.toThrow();
});
