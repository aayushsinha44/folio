import { Hono } from "hono";
import { apiRoutes } from "./adapters/http/api-routes";
import { handleError } from "./adapters/http/handle-error";

const app = new Hono();

app.onError(handleError);
app.get("/health", (c) => c.json({ status: "ok" }));
app.route("/api", apiRoutes);

export default app;
