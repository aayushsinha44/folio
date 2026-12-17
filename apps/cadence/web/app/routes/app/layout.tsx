import { SiteHeader, UserMenu, useOpening } from "@foundry/ui";
import { Outlet, redirect, type ShouldRevalidateFunction, useNavigation } from "react-router";
import { AgentsLink } from "../../components/agents-link";
import { BottomNav, HeaderNav } from "../../components/app-nav";
import { pageOf, SkeletonFor } from "../../components/skeletons";
import { APP_NAME } from "../../lib/app-name";
import { getUser } from "../../lib/auth";
import type { Route } from "./+types/layout";

/** Every route inside this layout needs a signed-in user. */
export async function clientLoader() {
  const user = await getUser();
  if (!user) throw redirect("/sign-in");
  return user;
}

// The user only changes through a form.
export const shouldRevalidate: ShouldRevalidateFunction = ({ formMethod }) => formMethod !== undefined;

export default function AppLayout({ loaderData: user }: Route.ComponentProps) {
  const next = useNavigation().location?.pathname;
  // Going to another page shows its outline at once, until its data arrives.
  const opening = useOpening(pageOf) && next !== undefined;

  return (
    <>
      <SiteHeader name={APP_NAME} home="/home" nav={<HeaderNav />}>
        <UserMenu user={user}>
          <AgentsLink />
        </UserMenu>
      </SiteHeader>
      {/* Room at the bottom of a phone's screen for the tab bar. */}
      <main className="mx-auto max-w-5xl px-4 pt-8 pb-28 sm:px-6 sm:py-10">
        {opening ? <SkeletonFor path={next} /> : <Outlet />}
      </main>
      <BottomNav />
    </>
  );
}
