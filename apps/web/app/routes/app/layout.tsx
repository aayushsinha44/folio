import { Outlet, redirect } from "react-router";
import { PageSkeleton } from "../../components/page-skeleton";
import { SiteHeader } from "../../components/site-header";
import { UserMenu } from "../../components/user-menu";
import { getUser } from "../../lib/auth.server";
import { ensureCurrency } from "../../lib/first-visit.server";
import { keepUnderModal } from "../../lib/pages";
import { rememberPage } from "../../lib/return-to.server";
import { timezoneContext } from "../../lib/timezone";
import { useOpening } from "../../lib/use-opening";
import { userContext } from "../../lib/user-context";
import type { Route } from "./+types/layout";

/** Every route inside this layout needs a signed-in user. */
export const middleware: Route.MiddlewareFunction[] = [
  async ({ request, context }) => {
    const user = await getUser(request);
    if (!user) throw redirect("/sign-in", { headers: await rememberPage(request) });
    context.set(userContext, await ensureCurrency(request, user, context.get(timezoneContext)));
  },
];

// Without a loader, the middleware would not run when moving between pages in the browser.
export const loader = ({ context }: Route.LoaderArgs) => context.get(userContext);

export const shouldRevalidate = keepUnderModal;

export default function AppLayout({ loaderData: user }: Route.ComponentProps) {
  return (
    <>
      <SiteHeader home="/home">
        <UserMenu user={user} />
      </SiteHeader>
      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
        {useOpening("page") ? <PageSkeleton /> : <Outlet />}
      </main>
    </>
  );
}
