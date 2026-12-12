import type { BookDetails } from "@folio/shared";
import { afterAll, beforeAll, expect, test } from "vitest";
import { createClient } from "./client";

type Request = Awaited<ReturnType<Awaited<ReturnType<typeof createClient>>["signUp"]>>;

let client: Awaited<ReturnType<typeof createClient>>;
let asha: Request;
let book: string;

const ravi = async () => (await (await asha(book)).json<BookDetails>()).people[1]!;
const invite = async (email: string) =>
  asha(`${book}/people/${(await ravi()).id}/invite/email`, { body: { email } });

beforeAll(async () => {
  client = await createClient();
  asha = await client.signUp("Asha");
  const body = { name: "Home", currency: "INR", period: "monthly", budget: null };
  const { id } = await (await asha("/api/books", { body })).json<{ id: string }>();
  book = `/api/books/${id}`;
  await asha(`${book}/people`, { body: { name: "Ravi" } });
  client.sent.length = 0;
});
afterAll(() => client.dispose());

test("only someone with a confirmed address can email an invite", async () => {
  expect((await invite("ravi@example.com")).status).toBe(403);
  expect(client.sent).toEqual([]);
  expect((await ravi()).access).toBe("tracked");

  await client.db.prepare("UPDATE users SET email_verified = 1").run();
});

test("the email has the person's link, and sending it again keeps that link", async () => {
  expect((await invite("not an address")).status).toBe(400);
  expect((await invite("ravi@example.com")).status).toBe(204);
  expect((await invite("ravi@work.example.com")).status).toBe(204);

  const { access, inviteToken } = await ravi();
  expect(access).toBe("invited");
  expect(client.sent.map(({ to, subject }) => [to, subject])).toEqual([
    ["ravi@example.com", "Asha invited you to Home"],
    ["ravi@work.example.com", "Asha invited you to Home"],
  ]);
  for (const { text } of client.sent) expect(text).toContain(`/join/${inviteToken}`);
});

test("a failed email says so, and too many are refused", async () => {
  client.env.EMAIL.send = () => Promise.reject(new Error("Not now"));
  expect((await invite("ravi@example.com")).status).toBe(503);
  client.restoreEmail();

  client.env.EMAIL_LIMIT.limit = async () => ({ success: false });
  expect((await invite("ravi@example.com")).status).toBe(429);
});

test("someone who joined cannot be invited again", async () => {
  client.env.EMAIL_LIMIT.limit = async () => ({ success: true });
  const join = `/api/invites/${(await ravi()).inviteToken}/join`;
  await (await client.signUp("Ravi"))(join, { method: "POST" });

  expect((await invite("ravi@example.com")).status).toBe(404);
});
