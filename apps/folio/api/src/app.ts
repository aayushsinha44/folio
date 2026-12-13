import { Hono } from "hono";
import { apiRoutes } from "./adapters/http/api-routes";
import { handleError } from "./adapters/http/handle-error";
import { recordRequest } from "./adapters/http/record-request";

export const app = new Hono();

app.onError(handleError);
app.get("/health", (c) => c.json({ status: "ok" }));
app.use("/api/*", recordRequest);
app.route("/api", apiRoutes);
