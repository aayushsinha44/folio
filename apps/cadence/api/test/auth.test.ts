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

test("there is no sign-in with a password", async () => {
  const body = { name: "Asha", email: "asha@example.com", password: "correct-horse" };

  expect((await client.request("/api/auth/sign-up/email", { body })).ok).toBe(false);
});

test("refuses a change that another site makes the browser send", async () => {
  const headers = { Origin: "https://elsewhere.example", "Content-Type": "text/plain" };
  const response = await client.request("/api/auth/sign-out", { method: "POST", headers });

  expect(response.status).toBe(403);
});
