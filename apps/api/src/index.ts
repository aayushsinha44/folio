import { Hono } from "hono";
import { apiRoutes } from "./adapters/http/api-routes";

const app = new Hono();

app.get("/health", (c) => c.json({ status: "ok" }));
app.route("/api", apiRoutes);

export default app;
