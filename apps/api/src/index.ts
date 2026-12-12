import type { Health } from "@expense/shared";
import { Hono } from "hono";

const app = new Hono<{ Bindings: Env }>();

app.get("/health", (c) => c.json<Health>({ status: "ok" }));

export default app;
