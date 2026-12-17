import { type BookDetails, type Expense, readRows } from "@folio/shared";
import { afterAll, beforeAll, expect, test } from "vitest";
import { createClient } from "./client";

const options = { dayFirst: true, defaultPayer: "Asha" };

let client: Awaited<ReturnType<typeof createClient>>;
let asha: Awaited<ReturnType<typeof client.signUp>>;
beforeAll(async () => {
  client = await createClient();
  asha = await client.signUp("Asha");
});
afterAll(() => client.dispose());

const details = async (book: string) => (await asha(book)).json<BookDetails>();
const list = async (book: string) => (await asha(`${book}/expenses/all`)).json<Expense[]>();

async function createBook(name: string) {
  const body = { name, currency: "INR", period: "monthly", budget: null };
  const { id } = await (await asha("/api/books", { body })).json<{ id: string }>();
  return `/api/books/${id}`;
}

test("rows are read with other headings, currency signs and date styles", () => {
  const row = { "Transaction Date": "1/2/2026", Description: "Tea", Cost: "₹1,250.50", category: "Food" };
  const read = (dayFirst: boolean) => readRows([row], { ...options, dayFirst }).expenses[0];

  expect(read(true)).toEqual({
    date: "2026-02-01",
    name: "Tea",
    amount: 125050,
    category: "Food",
    tags: [],
    paidBy: "Asha",
  });
  expect(read(false)?.date).toBe("2026-01-02");
});

test.each([
  ["2026-12-31", "2026-12-31"],
  ["31-12-26", "2026-12-31"],
  ["31 Dec 2026", "2026-12-31"],
  ["December 31, 2026", "2026-12-31"],
])("the date %s is read as %s", (text, date) => {
  const row = { Date: text, Name: "Tea", Amount: "1", Category: "Food" };
  expect(readRows([row], options).expenses[0]?.date).toBe(date);
});

test("every row that cannot be read is listed with its line", () => {
  const good = { Date: "2026-12-01", Name: "Tea", Amount: "10", Category: "Food" };
  const rows = [
    { ...good, Name: "x".repeat(200) },
    { ...good, Date: "31/02/2026" },
    { ...good, Amount: "-5" },
    { ...good, Name: "" },
    { ...good, Name: "x".repeat(201) },
  ];

  expect(readRows(rows, options).errors).toEqual([
    { line: 3, message: "The date is not valid" },
    { line: 4, message: "The amount is not valid" },
    { line: 5, message: "The name is missing" },
    { line: 6, message: "Use 200 characters or fewer" },
  ]);
  expect(readRows([{ Date: "x", Name: "y" }], options).errors).toEqual([
    { line: 1, message: "These columns are missing: Amount, Category" },
  ]);
});

test("a large file is imported once, however often it is sent", async () => {
  const book = await createBook("Big");
  const expenses = Array.from({ length: 600 }, (_, index) => ({
    date: "2026-12-01",
    name: `Item ${index}`,
    amount: 100 + index,
    category: `Category ${index % 120}`,
    tags: ["Online", `Tag ${index % 3}`],
    paidBy: index % 2 ? "asha" : "Ravi",
  }));
  // Two equal rows are two expenses.
  const body = { expenses: [...expenses, expenses[0]] };
  const send = async () => (await asha(`${book}/import/expenses`, { body })).json();

  expect(await send()).toEqual({ added: 601, skipped: 0 });
  expect(await send()).toEqual({ added: 0, skipped: 601 });

  const { people, categories, tags } = await details(book);
  expect(people.map(({ name, access }) => [name, access])).toEqual([
    ["Asha", "joined"],
    ["Ravi", "tracked"],
  ]);
  expect([categories.length, tags.length]).toEqual([120, 4]);
  expect((await list(book)).find(({ name }) => name === "Item 5")).toMatchObject({
    amount: 105,
    category: "Category 5",
    tags: ["Online", "Tag 2"],
    paidBy: people[0]!.id,
  });
});
