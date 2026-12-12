import type { BookDetails, Expense, Report } from "@expense/shared";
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

  const body = { name: "Home", currency: "INR", period: "monthly" };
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

test("an invited person can pay, and keeps their expenses after joining", async () => {
  await asha(`${book}/invites`, { body: { name: "Ravi K" } });
  const [me, invited] = (await details()).people;

  const add = (body: object) => asha(`${book}/expenses`, { body });
  const grocery = { name: "Vegetables", amount: 50000, category: "Grocery", tags: ["online"] };
  await add({ ...grocery, paidBy: me!.id, date: "2026-11-30" });
  await add({ ...grocery, paidBy: me!.id, date: "2026-12-01", tags: ["Online", "festival"] });
  await add({ ...grocery, paidBy: invited!.id, date: "2026-12-31", category: "grocery" });
  await add({ ...grocery, paidBy: invited!.id, date: "2026-12-05", category: "Rent", tags: [] });

  expect(await details()).toMatchObject({
    categories: ["Grocery", "Rent"],
    tags: ["festival", "online"],
  });

  const invite = `/api/invites/${invited!.invite!.token}`;
  expect(await (await ravi(invite)).json()).toEqual({ bookName: "Home", name: "Ravi K" });
  expect((await asha(`${invite}/accept`, { method: "POST" })).status).toBe(409);
  expect((await ravi(`${invite}/accept`, { method: "POST" })).status).toBe(200);
  expect((await ravi(`${invite}/accept`, { method: "POST" })).status).toBe(404);

  const { people } = await details();
  expect(people.map(({ name }) => name)).toEqual(["Asha", "Ravi"]);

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
  const [expense] = await (await asha(`${book}/expenses?${december}`)).json<Expense[]>();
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

test("an invite can be replaced, and cancelled only without expenses", async () => {
  await asha(`${book}/invites`, { body: { name: "Meera" } });
  const meera = async () => (await details()).people.find(({ name }) => name === "Meera");
  const before = (await meera())!;
  const invite = `${book}/invites/${before.id}`;

  await asha(`${invite}/new-link`, { method: "POST" });
  expect((await ravi(`/api/invites/${before.invite!.token}`)).status).toBe(404);

  const body = { name: "Tea", amount: 10, category: "Food", tags: [], paidBy: before.id, date: "2027-01-01" };
  const { id } = await (await asha(`${book}/expenses`, { body })).json<{ id: string }>();
  expect((await asha(invite, { method: "DELETE" })).status).toBe(409);

  await asha(`${book}/expenses/${id}`, { method: "DELETE" });
  expect((await asha(invite, { method: "DELETE" })).status).toBe(204);
  expect(await meera()).toBeUndefined();
});
