import type { User } from "@expense/shared";
import { afterAll, beforeAll, expect, test } from "vitest";
import { cookiesFrom, createClient } from "./client";

const email = "asha@example.com";

let client: Awaited<ReturnType<typeof createClient>>;
beforeAll(async () => {
  client = await createClient();
});
afterAll(() => client.dispose());

test("a user can change their name and default currency", async () => {
  const asha = await client.signUp("Asha");
  const me = async () => (await asha("/api/me")).json<User>();
  expect(await me()).toMatchObject({ name: "Asha", currency: null });

  const body = { name: "Asha Rao", currency: "USD" };
  expect((await asha("/api/me", { method: "PUT", body })).status).toBe(204);
  expect(await me()).toMatchObject({ ...body, email });
});

test("changing a password signs out other devices", async () => {
  const signIn = (password: string) =>
    client.request("/api/auth/sign-in/email", { body: { email, password } });
  const phone = cookiesFrom(await signIn("correct-horse"));
  const laptop = cookiesFrom(await signIn("correct-horse"));

  const change = (currentPassword: string) =>
    client.request("/api/auth/change-password", {
      cookie: laptop,
      body: { currentPassword, newPassword: "battery-staple", revokeOtherSessions: true },
    });
  expect((await change("wrong-password")).status).toBe(400);

  const changed = await change("correct-horse");
  expect((await client.request("/api/me", { cookie: phone })).status).toBe(401);
  expect((await client.request("/api/me", { cookie: cookiesFrom(changed) })).status).toBe(200);
  expect((await signIn("correct-horse")).status).toBe(401);
  expect((await signIn("battery-staple")).status).toBe(200);
});
