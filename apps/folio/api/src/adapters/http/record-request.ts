import { createMiddleware } from "hono/factory";
import { routePath } from "hono/route";
import type { AppEnv } from "./app-env";

/**
 * Records how each request went. Columns: blob1 is the method, blob2 the route, double1 the status
 * and double2 the milliseconds taken. Alerts in `infra/` read them by position.
 * The route is the pattern, such as `/api/books/:bookId`, as real paths hold ids and invite tokens.
 */
export const recordRequest = createMiddleware<AppEnv>(async (c, next) => {
  const start = performance.now();
  await next();
  const route = routePath(c, -1);

  c.env.REQUESTS.writeDataPoint({
    indexes: [route],
    blobs: [c.req.method, route],
    doubles: [c.res.status, performance.now() - start],
  });
});
