import { createRequestHandler, RouterContextProvider } from "react-router";
import { timezoneContext } from "../app/lib/timezone";

const handleRequest = createRequestHandler(
  () => import("virtual:react-router/server-build"),
  import.meta.env.MODE,
);

export default {
  fetch(request) {
    const context = new RouterContextProvider();
    if (request.cf?.timezone) context.set(timezoneContext, request.cf.timezone);
    return handleRequest(request, context);
  },
} satisfies ExportedHandler<Env>;
