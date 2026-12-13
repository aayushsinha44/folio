import { afterAll, beforeAll, expect, it } from "vitest";
import { app } from "../src/app";
import { createClient } from "./client";

let client: Awaited<ReturnType<typeof createClient>>;
beforeAll(async () => void (client = await createClient()));
afterAll(() => client.dispose());

it("refuses a change that another site makes the browser send", async () => {
  const headers = { Origin: "https://elsewhere.example", "Content-Type": "text/plain" };
  const response = await app.request("http://localhost/api/books", { method: "POST", headers }, client.env);

  expect(response.status).toBe(403);
});
