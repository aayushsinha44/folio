import { callApi } from "../../lib/api.server";
import type { Route } from "./+types/google-callback";

/** Google sends the user back here. The API checks the response and starts the session. */
export async function loader({ request }: Route.LoaderArgs) {
  const { pathname, search } = new URL(request.url);
  const response = await callApi(request, pathname + search);

  // A copy, because React Router edits the headers and those of a fetched response are read-only.
  return new Response(response.body, response);
}
