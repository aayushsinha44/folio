import { decode } from "hono/jwt";
import { afterAll, beforeAll, expect, test } from "vitest";
import { cookiesFrom, createClient } from "./client";

const user = { name: "Asha", email: "asha@example.com", password: "correct-horse" };

let client: Awaited<ReturnType<typeof createClient>>;
beforeAll(async () => {
  client = await createClient();
});
afterAll(() => client.dispose());

test("a visitor without a session is rejected", async () => {
  expect((await client.request("/api/me")).status).toBe(401);
});

test("each device has its own session, and signing out ends only that one", async () => {
  const phone = cookiesFrom(await client.request("/api/auth/sign-up/email", { body: user }));
  const laptop = cookiesFrom(await client.request("/api/auth/sign-in/email", { body: user }));

  const me = await client.request("/api/me", { cookie: phone });
  expect(await me.json()).toMatchObject({ name: user.name, email: user.email });

  expect((await client.request("/api/auth/sign-out", { cookie: phone, body: {} })).status).toBe(200);

  expect((await client.request("/api/me", { cookie: phone })).status).toBe(401);
  expect((await client.request("/api/me", { cookie: laptop })).status).toBe(200);
});

test("a session is stored as a JWT that lasts 30 days", async () => {
  const row = await client.db
    .prepare("SELECT token, user_id FROM sessions")
    .first<{ token: string; user_id: string }>();
  const { payload } = decode(row!.token);

  expect(payload.sub).toBe(row!.user_id);
  expect(payload.exp! - Date.now() / 1000).toBeCloseTo(30 * 24 * 60 * 60, -2);
});

test("a wrong password is rejected", async () => {
  const response = await client.request("/api/auth/sign-in/email", {
    body: { ...user, password: "wrong-password" },
  });

  expect(response.status).toBe(401);
});

test("Google login sends the user to Google and back to this app", async () => {
  const response = await client.request("/api/auth/sign-in/social", { body: { provider: "google" } });
  const { url } = await response.json<{ url: string }>();
  const google = new URL(url);

  expect(google.hostname).toBe("accounts.google.com");
  expect(google.searchParams.get("redirect_uri")).toBe("http://localhost/api/auth/callback/google");
  expect(google.searchParams.get("scope")).toBe("email profile openid");
});
