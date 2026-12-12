import { afterAll, afterEach, beforeAll, expect, test, vi } from "vitest";
import { cookiesFrom, createClient } from "./client";

const encode = (value: object) => Buffer.from(JSON.stringify(value)).toString("base64url");

/** Answers the token request the way Google would, for this person. */
function fakeGoogle(person: { sub: string; name: string; email: string }) {
  const id_token = `${encode({ alg: "RS256" })}.${encode({ ...person, email_verified: true })}.x`;
  vi.stubGlobal("fetch", async () =>
    Response.json({ access_token: "token", id_token, token_type: "Bearer", expires_in: 3600 }),
  );
}

let client: Awaited<ReturnType<typeof createClient>>;
beforeAll(async () => {
  client = await createClient();
});
afterEach(() => vi.unstubAllGlobals());
afterAll(() => client.dispose());

async function signInWithGoogle() {
  const body = { provider: "google", callbackURL: "/home", errorCallbackURL: "/sign-in" };
  const start = await client.request("/api/auth/sign-in/social", { body });
  const state = new URL((await start.json<{ url: string }>()).url).searchParams.get("state");

  return client.request(`/api/auth/callback/google?code=code&state=${state}`, {
    cookie: cookiesFrom(start),
  });
}

test("a new Google user gets an account, and cannot sign in with a password", async () => {
  fakeGoogle({ sub: "1", name: "Ravi", email: "ravi@example.com" });
  const response = await signInWithGoogle();

  expect(response.headers.get("location")).toBe("/home");
  const me = await client.request("/api/me", { cookie: cookiesFrom(response) });
  expect(await me.json()).toMatchObject({ name: "Ravi", email: "ravi@example.com" });

  const body = { email: "ravi@example.com", password: "any-password" };
  expect((await client.request("/api/auth/sign-in/email", { body })).status).toBe(401);
});

test("a new Google user is welcomed once, without having to confirm the address", async () => {
  client.sent.length = 0;
  fakeGoogle({ sub: "3", name: "Meera", email: "meera@example.com" });
  await signInWithGoogle();
  await signInWithGoogle();

  expect(client.sent.map(({ to, subject }) => [to, subject])).toEqual([
    ["meera@example.com", "Welcome to Folio"],
  ]);
  expect(client.sent[0]!.text).toContain("Create your first book");
  expect(client.sent[0]!.text).not.toContain("verify-email");
});

test("Google does not open an account that someone made with a password", async () => {
  const body = { name: "Asha", email: "asha@example.com", password: "correct-horse" };
  await client.request("/api/auth/sign-up/email", { body });

  fakeGoogle({ sub: "2", name: "Asha", email: "asha@example.com" });
  const response = await signInWithGoogle();

  expect(response.headers.get("location")).toContain("/sign-in?error=account_not_linked");
});
