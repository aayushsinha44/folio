import type { BookDetails } from "@folio/shared";
import { afterAll, beforeAll, expect, test } from "vitest";
import { runDailyJob } from "../src/daily-job";
import { createClient } from "./client";

type Request = Awaited<ReturnType<Awaited<ReturnType<typeof createClient>>["signUp"]>>;

/** 9:00 in India on that date. */
const morning = (date: string) => Date.parse(`${date}T03:30:00Z`);

let client: Awaited<ReturnType<typeof createClient>>;
let asha: Request;
let book: string;

beforeAll(async () => {
  client = await createClient();
  asha = await client.signUp("Asha");
  const body = { name: "Home <b>", currency: "INR", period: "monthly", budget: null };
  const { id } = await (await asha("/api/books", { body })).json<{ id: string }>();
  book = `/api/books/${id}`;
  await setBudget(100_000, [50, 80, 100]);
});
afterAll(() => client.dispose());

const details = async () => (await asha(book)).json<BookDetails>();

const setBudget = (amount: number, alertAt: number[]) =>
  asha(`${book}/budgets`, { method: "PUT", body: { kind: "overall", amount, alertAt } });

async function spend(amount: number, date: string) {
  const paidBy = (await details()).personId;
  const body = { name: "Rice", amount, category: "Grocery", tags: [], paidBy, date };
  expect((await asha(`${book}/expenses`, { body })).ok).toBe(true);
}

/** Runs the job, and returns the subjects of the emails it sent. */
async function alertsOn(date: string) {
  client.sent.length = 0;
  await runDailyJob(client.env, morning(date));
  return client.sent.map(({ subject }) => subject);
}

test("a new user is welcomed, and alerts wait until the address is confirmed", async () => {
  const [welcome] = client.sent;
  expect(welcome).toMatchObject({ to: "asha@example.com" });
  expect(welcome!.html).not.toContain("Asha");

  await spend(55_000, "2026-12-01");
  expect(await alertsOn("2026-12-02")).toEqual([]);

  const link = new URL(welcome!.text.match(/http\S+verify-email\S+/)![0]);
  const response = await client.request(link.pathname + link.search);
  expect(response.headers.get("location")).not.toContain("error");
  expect(await (await asha("/api/me")).json()).toMatchObject({ emailVerified: true });
});

test("each level is sent once, and only the highest when several are passed", async () => {
  expect(await alertsOn("2026-12-02")).toEqual(["Home <b>: Whole book is at 55%"]);
  expect(client.sent[0]!.html).toContain("Home &lt;b&gt;");
  expect(await alertsOn("2026-12-03")).toEqual([]);

  await spend(60_000, "2026-12-03");
  expect(await alertsOn("2026-12-04")).toEqual(["Home <b>: Whole book is at 115%"]);
  expect(await alertsOn("2026-12-05")).toEqual([]);
});

test("the last day of a period still counts, and a new period starts again", async () => {
  await spend(85_000, "2027-01-31");
  expect(await alertsOn("2027-02-01")).toEqual(["Home <b>: Whole book is at 85%"]);
  expect(await alertsOn("2027-02-02")).toEqual([]);
});

test("a changed amount starts again", async () => {
  await setBudget(50_000, [100]);
  expect(await alertsOn("2026-12-31")).toEqual(["Home <b>: Whole book is at 230%"]);
});

test("a failed email is tried again the next day", async () => {
  await setBudget(40_000, [100]);
  client.env.EMAIL.send = () => Promise.reject(new Error("Not now"));
  expect(await alertsOn("2026-12-30")).toEqual([]);

  client.restoreEmail();
  expect(await alertsOn("2026-12-31")).toHaveLength(1);
});

test("alerts can be turned off for a budget or by a person", async () => {
  await setBudget(30_000, []);
  expect(await alertsOn("2026-12-31")).toEqual([]);

  await setBudget(30_000, [100]);
  const body = { budgetAlerts: false };
  expect((await asha(`${book}/people/me/emails`, { method: "PUT", body })).status).toBe(204);
  expect((await details()).budgetAlerts).toBe(false);
  expect(await alertsOn("2026-12-31")).toEqual([]);
});
