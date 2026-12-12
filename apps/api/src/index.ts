import { Hono } from "hono";
import type { AppEnv } from "./adapters/http/app-env";
import { bookRoutes } from "./adapters/http/book-routes";
import { createContainer } from "./container";

const app = new Hono<AppEnv>();

app.use(async (c, next) => {
  c.set("container", createContainer(c.env));
  await next();
});

app.get("/health", (c) => c.json({ status: "ok" }));
app.get("/hello", (c) => c.json({ message: "Hello from the API" }));
app.route("/books", bookRoutes);

export default app;
