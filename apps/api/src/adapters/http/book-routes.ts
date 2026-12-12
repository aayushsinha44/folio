import { newBookSchema } from "@expense/shared";
import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import type { AppEnv } from "./app-env";

export const bookRoutes = new Hono<AppEnv>()
  .get("/", async (c) => c.json(await c.var.container.listBooks.execute()))
  .post("/", zValidator("json", newBookSchema), async (c) =>
    c.json(await c.var.container.createBook.execute(c.req.valid("json")), 201),
  );
