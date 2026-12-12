import { expect, test } from "vitest";
import app from "../src/index";

test("health is ok", async () => {
  const response = await app.request("/health");

  expect(await response.json()).toEqual({ status: "ok" });
});
