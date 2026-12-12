import { Button } from "@expense/ui";
import { Form, Outlet, redirect } from "react-router";
import { SiteHeader } from "../../components/site-header";
import { getUser } from "../../lib/auth.server";
import { rememberPage } from "../../lib/return-to.server";
import { userContext } from "../../lib/user-context";
import type { Route } from "./+types/layout";

/** Every route inside this layout needs a signed-in user. */
export const middleware: Route.MiddlewareFunction[] = [
  async ({ request, context }) => {
    const user = await getUser(request);
    if (!user) throw redirect("/sign-in", { headers: await rememberPage(request) });
    context.set(userContext, user);
  },
];

// Without a loader, the middleware would not run when moving between pages in the browser.
export const loader = ({ context }: Route.LoaderArgs) => context.get(userContext);

export default function AppLayout() {
  return (
    <>
      <SiteHeader>
        <Form method="post" action="/sign-out">
          <Button variant="secondary">Sign out</Button>
        </Form>
      </SiteHeader>
      <main className="mx-auto max-w-4xl px-6 py-10">
        <Outlet />
      </main>
    </>
  );
}
