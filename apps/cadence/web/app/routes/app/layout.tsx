import { PageSkeleton, SiteHeader, UserMenu, useOpening } from "@foundry/ui";
import { Outlet, redirect, type ShouldRevalidateFunction } from "react-router";
import { AppNav } from "../../components/app-nav";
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
  return (
    <>
      <SiteHeader name={APP_NAME} home="/home">
        <UserMenu user={user} />
      </SiteHeader>
      <AppNav />
      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
        {useOpening() ? <PageSkeleton /> : <Outlet />}
      </main>
    </>
  );
}
