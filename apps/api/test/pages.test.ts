import { type BookDetails, type ExpensePage, measureBudgets, trackBudgets } from "@folio/shared";
import { afterAll, beforeAll, expect, test } from "vitest";
import { createClient } from "./client";

type Request = Awaited<ReturnType<Awaited<ReturnType<typeof createClient>>["signUp"]>>;

const COUNT = 250;
const december = "from=2026-12-01&to=2026-12-31";

let client: Awaited<ReturnType<typeof createClient>>;
let asha: Request;
let book: string;
let details: BookDetails;

const page = async (query: string) =>
  (await asha(`${book}/expenses?${query}`)).json<ExpensePage>();

/** Follows `next` to the end. */
async function allPages(query = december) {
  const pages = [await page(query)];
  while (pages.at(-1)!.next) pages.push(await page(`${query}&after=${pages.at(-1)!.next}`));
  return pages;
}

beforeAll(async () => {
  client = await createClient();
  asha = await client.signUp("Asha");
  const body = { name: "Home", currency: "INR", period: "monthly", budget: 100_000 };
  const { id } = await (await asha("/api/books", { body })).json<{ id: string }>();
  book = `/api/books/${id}`;

  // Many share a day, so the order within a day matters. The last one is in another month.
  const expenses = Array.from({ length: COUNT }, (_, index) => ({
    name: `Expense ${index}`,
    amount: 100 + index,
    category: index % 2 ? "Grocery" : "Travel",
    tags: index % 5 ? [] : ["online"],
    paidBy: index % 3 ? "Asha" : "Ravi",
    date: `2026-12-${String(1 + (index % 4)).padStart(2, "0")}`,
  }));
  const november = { ...expenses[0]!, name: "Old", date: "2026-11-30" };
  await asha(`${book}/import/expenses`, { body: { expenses: [...expenses, november] } });

  const set = (body: object) =>
    asha(`${book}/budgets`, { method: "PUT", body: { alertAt: [], amount: 9_000, ...body } });
  await set({ kind: "category", name: "Grocery" });
  await set({ kind: "tag", name: "online" });
  details = await (await asha(book)).json<BookDetails>();
});
afterAll(() => client.dispose());

test("pages of 100 together hold every expense once, in the same order as the full list", async () => {
  const pages = await allPages();
  expect(pages.map(({ expenses }) => expenses.length)).toEqual([100, 100, 50]);

  const all = await (await asha(`${book}/expenses/all`)).json<ExpensePage["expenses"]>();
  expect(all).toHaveLength(COUNT + 1);
  expect(pages.flatMap(({ expenses }) => expenses)).toEqual(all.slice(0, COUNT));
});

test("every page has the totals of the whole period", async () => {
  const total = Array.from({ length: COUNT }, (_, index) => 100 + index).reduce((a, b) => a + b);

  for (const page of await allPages()) expect(page).toMatchObject({ count: COUNT, total });
});

test("budgets next to expenses are the same with and without pages", async () => {
  const pages = await allPages();
  const { budgets } = details;
  const whole = pages.flatMap(({ expenses }) => expenses);
  const expected = trackBudgets(budgets, whole, pages[0]!.totalsFromHere!);

  const paged = pages.flatMap(({ expenses, totalsFromHere }) => [
    ...trackBudgets(budgets, expenses, totalsFromHere!),
  ]);
  expect(new Map(paged)).toEqual(expected);

  // The oldest expense is the first thing that was spent.
  const oldest = whole.at(-1)!;
  expect(expected.get(oldest.id)?.spent).toBe(oldest.amount);
  for (const use of measureBudgets(budgets, pages[0]!.periodTotals)) {
    const covered = whole.filter(({ category, tags }) =>
      use.kind === "overall" ? true : use.kind === "tag" ? tags.includes("online") : category === "Grocery",
    );
    expect(use.spent).toBe(covered.reduce((sum, { amount }) => sum + amount, 0));
  }
});

test("filters can be combined, and work across pages", async () => {
  const whole = (await allPages()).flatMap(({ expenses }) => expenses);
  const ravi = details.people.find(({ name }) => name === "Ravi")!.id;

  const grocery = await allPages(`${december}&category=Grocery`);
  expect(grocery.map(({ expenses }) => expenses.length)).toEqual([100, 25]);
  expect(grocery.flatMap(({ expenses }) => expenses)).toEqual(
    whole.filter(({ category }) => category === "Grocery"),
  );

  const matching = whole.filter(
    ({ category, tags, paidBy }) => category === "Travel" && tags.includes("online") && paidBy === ravi,
  );
  const found = await page(`${december}&category=Travel&tag=online&paidBy=${ravi}`);
  expect(found.expenses).toEqual(matching);
  expect(found).toMatchObject({
    count: matching.length,
    total: matching.reduce((sum, { amount }) => sum + amount, 0),
    periodTotals: (await page(december)).periodTotals,
    totalsFromHere: null,
  });

  expect(await page(`${december}&tag=unknown`)).toMatchObject({ expenses: [], count: 0, total: 0 });
});

test("adding and deleting newer expenses does not shift the next page", async () => {
  const first = await page(december);
  const before = await page(`${december}&after=${first.next}`);

  const { id: paidBy } = details.people[0]!;
  const body = { name: "New", amount: 5, category: "Grocery", tags: [], paidBy, date: "2026-12-31" };
  await asha(`${book}/expenses`, { body });
  await asha(`${book}/expenses/${first.expenses[3]!.id}`, { method: "DELETE" });

  const after = await page(`${december}&after=${first.next}`);
  expect(after.expenses).toEqual(before.expenses);
});

test("an id from another book shows nothing", async () => {
  const ravi = await client.signUp("Ravi");
  const body = { name: "Trip", currency: "INR", period: "none", budget: null };
  const { id } = await (await ravi("/api/books", { body })).json<{ id: string }>();
  const { next } = await page(december);

  const response = await ravi(`/api/books/${id}/expenses?after=${next}`);
  expect((await response.json<ExpensePage>()).expenses).toEqual([]);
});
