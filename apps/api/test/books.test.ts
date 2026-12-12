import type { BookDetails, ExpensePage, Report } from "@folio/shared";
import { afterAll, beforeAll, expect, test } from "vitest";
import { createClient } from "./client";

type Request = Awaited<ReturnType<Awaited<ReturnType<typeof createClient>>["signUp"]>>;

let client: Awaited<ReturnType<typeof createClient>>;
let asha: Request;
let ravi: Request;
let book: string;

const details = async () => (await asha(book)).json<BookDetails>();
const december = "from=2026-12-01&to=2026-12-31";

beforeAll(async () => {
  client = await createClient();
  asha = await client.signUp("Asha");
  ravi = await client.signUp("Ravi");

  const body = { name: "Home", currency: "INR", period: "monthly", budget: 5000000 };
  const created = await asha("/api/books", { body });
  book = `/api/books/${(await created.json<{ id: string }>()).id}`;
});
afterAll(() => client.dispose());

test("only people in a book can see it", async () => {
  expect(await details()).toMatchObject({ name: "Home", people: [{ name: "Asha" }] });
  expect((await ravi(book)).status).toBe(404);
  expect((await ravi(`${book}/expenses`)).status).toBe(404);
  expect((await client.request(book)).status).toBe(401);
});

test("expenses can be recorded for someone, who can join later", async () => {
  await asha(`${book}/people`, { body: { name: "Ravi K" } });
  const [me, tracked] = (await details()).people;
  expect(tracked).toMatchObject({ name: "Ravi K", access: "tracked", inviteToken: null });
  expect((await details()).personId).toBe(me!.id);

  const add = (body: object) => asha(`${book}/expenses`, { body });
  const grocery = { name: "Vegetables", amount: 50000, category: "Grocery", tags: ["online"] };
  await add({ ...grocery, paidBy: me!.id, date: "2026-11-30" });
  await add({ ...grocery, paidBy: me!.id, date: "2026-12-01", tags: ["Online", "festival"] });
  await add({ ...grocery, paidBy: tracked!.id, date: "2026-12-31", category: "grocery" });
  await add({ ...grocery, paidBy: tracked!.id, date: "2026-12-05", category: "Rent", tags: [] });

  expect(await details()).toMatchObject({
    categories: ["Grocery", "Rent"],
    tags: ["festival", "online"],
  });

  await asha(`${book}/people/${tracked!.id}/invite`, { method: "PUT" });
  const invited = (await details()).people[1]!;
  expect(invited.access).toBe("invited");

  const invite = `/api/invites/${invited.inviteToken}`;
  expect(await (await ravi(invite)).json()).toEqual({ bookName: "Home", name: "Ravi K" });
  expect((await asha(`${invite}/join`, { method: "POST" })).status).toBe(409);
  expect((await ravi(`${invite}/join`, { method: "POST" })).status).toBe(204);
  expect((await ravi(`${invite}/join`, { method: "POST" })).status).toBe(404);

  const { people } = await details();
  expect(people.map(({ name, access }) => [name, access])).toEqual([
    ["Asha", "joined"],
    ["Ravi", "joined"],
  ]);
  const stored = client.db.prepare("SELECT name FROM book_people WHERE id = ?").bind(tracked!.id);
  expect(await stored.first("name")).toBe("Ravi");

  const report = await (await ravi(`${book}/report?${december}`)).json<Report>();
  const [a, r] = people.map(({ id }) => id) as [string, string];
  expect(report).toEqual({
    total: 150000,
    byPerson: { [a]: 50000, [r]: 100000 },
    categories: [
      { name: "Grocery", total: 100000, byPerson: { [a]: 50000, [r]: 50000 } },
      { name: "Rent", total: 50000, byPerson: { [r]: 50000 } },
    ],
    tags: expect.arrayContaining([
      { name: "online", total: 100000, byPerson: { [a]: 50000, [r]: 50000 } },
      { name: "festival", total: 50000, byPerson: { [a]: 50000 } },
    ]),
  });
});

test("an expense can be changed and deleted", async () => {
  const { expenses } = await (await asha(`${book}/expenses?${december}`)).json<ExpensePage>();
  const [expense] = expenses;
  const path = `${book}/expenses/${expense!.id}`;

  const body = { ...expense, amount: 12550, tags: ["gift"] };
  expect((await ravi(path, { method: "PUT", body })).status).toBe(200);
  expect(await (await asha(path)).json()).toMatchObject({ amount: 12550, tags: ["gift"] });

  await asha(path, { method: "DELETE" });
  expect((await asha(path)).status).toBe(404);
});

test("the payer must be in the book", async () => {
  const body = { name: "X", amount: 1, category: "Y", tags: [], paidBy: "nobody", date: "2026-12-01" };
  expect((await asha(`${book}/expenses`, { body })).status).toBe(400);
});

test("an invite can be turned off, and someone with expenses cannot be removed", async () => {
  await asha(`${book}/people`, { body: { name: "Meera" } });
  const meera = async () => (await details()).people.find(({ name }) => name === "Meera");
  const { id: personId } = (await meera())!;
  const person = `${book}/people/${personId}`;

  await asha(`${person}/invite`, { method: "PUT" });
  const { inviteToken } = (await meera())!;
  await asha(`${person}/invite`, { method: "DELETE" });
  expect((await ravi(`/api/invites/${inviteToken}`)).status).toBe(404);
  expect((await meera())?.access).toBe("tracked");

  const body = { name: "Tea", amount: 10, category: "Food", tags: [], paidBy: personId, date: "2027-01-01" };
  const { id } = await (await asha(`${book}/expenses`, { body })).json<{ id: string }>();
  expect((await asha(person, { method: "DELETE" })).status).toBe(409);

  await asha(`${book}/expenses/${id}`, { method: "DELETE" });
  expect((await asha(person, { method: "DELETE" })).status).toBe(204);
  expect(await meera()).toBeUndefined();
});

test("someone who joined cannot be removed or invited again", async () => {
  const { people } = await details();
  const ravis = people.find(({ name }) => name === "Ravi")!;

  await asha(`${book}/people/${ravis.id}/invite`, { method: "PUT" });
  await asha(`${book}/people/${ravis.id}`, { method: "DELETE" });
  expect((await details()).people).toEqual(people);
});

test("budgets can be set for the book, a category, a person or a tag, and removed", async () => {
  const set = (body: object) =>
    asha(`${book}/budgets`, { method: "PUT", body: { alertAt: [80], ...body } });
  await set({ kind: "category", name: "GROCERY", amount: 100000 });
  await set({ kind: "tag", name: "brand new", amount: 20000 });
  await set({ kind: "overall", amount: 4000000 });
  await set({ kind: "category", name: "Grocery", amount: 120000 });
  expect((await set({ kind: "tag", name: "x", amount: 0 })).status).toBe(400);
  expect((await set({ kind: "person", personId: "nobody", amount: 10 })).status).toBe(400);

  await asha(`${book}/people`, { body: { name: "Meera" } });
  const personId = (await details()).people.find(({ name }) => name === "Meera")!.id;
  await set({ kind: "person", personId, amount: 30000 });

  const { budgets } = await details();
  expect(budgets.map(({ kind, name, amount }) => [kind, name, amount])).toEqual([
    ["overall", null, 4000000],
    ["category", "Grocery", 120000],
    ["person", "Meera", 30000],
    ["tag", "brand new", 20000],
  ]);

  await asha(`${book}/budgets/${budgets[1]!.targetId}`, { method: "DELETE" });
  await asha(`${book}/people/${personId}`, { method: "DELETE" });
  expect((await details()).budgets.map(({ kind }) => kind)).toEqual(["overall", "tag"]);
});

test("a book can be renamed by anyone in it, but deleted only by its admin", async () => {
  const body = { name: "Our home", period: "weekly" };
  expect((await ravi(book, { method: "PUT", body })).status).toBe(204);
  expect(await details()).toMatchObject({ ...body, currency: "INR", role: "admin" });

  expect((await ravi(book, { method: "DELETE" })).status).toBe(403);
  expect((await asha(book, { method: "DELETE" })).status).toBe(204);
  expect((await asha(book)).status).toBe(404);

  for (const table of ["books", "book_people", "budgets", "expenses", "expense_tags", "categories", "tags"]) {
    expect(await client.db.prepare(`SELECT count(*) AS rows FROM ${table}`).first("rows")).toBe(0);
  }
});
