import { profileSchema } from "@expense/shared";
import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import type { AppEnv } from "./app-env";

/** The signed-in user. Changing a password is part of Better Auth, under /auth. */
export const userRoutes = new Hono<AppEnv>()
  .get("/", (c) => c.json(c.var.user))
  .put("/", zValidator("json", profileSchema), async (c) => {
    await c.var.container.users.update(c.var.user.id, c.req.valid("json"));
    return c.body(null, 204);
  });
