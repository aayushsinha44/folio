import { afterAll, beforeAll, expect, test } from "vitest";
import { cookiesFrom, createClient } from "./client";

let client: Awaited<ReturnType<typeof createClient>>;
beforeAll(async () => void (client = await createClient()));
afterAll(() => client.dispose());

const ravi = { sub: "1", name: "Ravi", email: "ravi@example.com" };

test("health is ok", async () => {
  expect(await (await client.request("/health")).json()).toEqual({ status: "ok" });
});

test("the API needs a session", async () => {
  expect((await client.request("/api/me")).status).toBe(401);
});

test("Google login sends the user to Google and back to this app", async () => {
  const response = await client.request("/api/auth/sign-in/social", { body: { provider: "google" } });
  const google = new URL((await response.json<{ url: string }>()).url);

  expect(google.hostname).toBe("accounts.google.com");
  expect(google.searchParams.get("redirect_uri")).toBe("http://localhost/api/auth/callback/google");
  expect(google.searchParams.get("scope")).toBe("email profile openid");
});

test("a new Google user gets an account in Cadence's own database", async () => {
  const response = await client.signInWithGoogle(ravi);

  expect(response.headers.get("location")).toBe("/home");
  const me = await client.request("/api/me", { cookie: cookiesFrom(response) });
  expect(await me.json()).toMatchObject({ name: "Ravi", email: "ravi@example.com" });
  expect(await client.db.prepare("SELECT email FROM users").all()).toMatchObject({
    results: [{ email: "ravi@example.com" }],
  });
});

test("signing out ends the session", async () => {
  const cookie = cookiesFrom(await client.signInWithGoogle(ravi));
  await client.request("/api/auth/sign-out", { body: {}, cookie });

  expect((await client.request("/api/me", { cookie })).status).toBe(401);
});

test("a new Google user is welcomed once, without having to confirm the address", async () => {
  client.sent.length = 0;
  const meera = { sub: "3", name: "Meera", email: "meera@example.com" };
  await client.signInWithGoogle(meera);
  await client.signInWithGoogle(meera);

  expect(client.sent.map(({ to, subject }) => [to, subject])).toEqual([["meera@example.com", "Welcome to Cadence"]]);
  expect(client.sent[0]!.text).not.toContain("verify-email");
});

test("signing up with a password sends a link to confirm the address", async () => {
  client.sent.length = 0;
  const body = { name: "Asha", email: "asha@example.com", password: "correct-horse" };
  const response = await client.request("/api/auth/sign-up/email", { body });

  const me = await client.request("/api/me", { cookie: cookiesFrom(response) });
  expect(await me.json()).toMatchObject({ name: "Asha", emailVerified: false });
  expect(client.sent).toHaveLength(1);
  expect(client.sent[0]).toMatchObject({ to: "asha@example.com", subject: "Welcome to Cadence, please confirm your email" });
  expect(client.sent[0]!.text).toContain("verify-email");
  // The name was typed by someone who has not proved the address is theirs.
  expect(client.sent[0]!.text).not.toContain("Asha");
});

test("signing in with the password works, and a wrong one is rejected", async () => {
  const email = "asha@example.com";

  expect((await client.request("/api/auth/sign-in/email", { body: { email, password: "correct-horse" } })).status).toBe(200);
  expect((await client.request("/api/auth/sign-in/email", { body: { email, password: "wrong-horse" } })).status).toBe(401);
});

test("refuses a change that another site makes the browser send", async () => {
  const headers = { Origin: "https://elsewhere.example", "Content-Type": "text/plain" };
  const response = await client.request("/api/auth/sign-out", { method: "POST", headers });

  expect(response.status).toBe(403);
});
