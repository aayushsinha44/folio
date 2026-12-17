import { SiteHeader, UserMenu } from "@foundry/ui";
import { Outlet, redirect, type ShouldRevalidateFunction } from "react-router";
import { PageSkeleton } from "../../components/page-skeleton";
import { ProfileLink } from "../../components/profile-link";
import { APP_NAME } from "../../lib/app-name";
import { getUser } from "../../lib/auth";
import { ensureCurrency } from "../../lib/first-visit";
import { rememberPage } from "../../lib/return-to";
import { useOpening } from "../../lib/use-opening";
import type { Route } from "./+types/layout";

/** Every route inside this layout needs a signed-in user. */
export async function clientLoader({ request }: Route.ClientLoaderArgs) {
  const user = await getUser();
  if (!user) {
    rememberPage(request.url);
    throw redirect("/sign-in");
  }
  return ensureCurrency(user);
}

// The user only changes through a form. A session that ends shows up as a 401 from any page's data.
export const shouldRevalidate: ShouldRevalidateFunction = ({ formMethod }) => formMethod !== undefined;

export default function AppLayout({ loaderData: user }: Route.ComponentProps) {
  return (
    <>
      <SiteHeader name={APP_NAME} home="/home">
        <UserMenu user={user}>
          <ProfileLink />
        </UserMenu>
      </SiteHeader>
      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
        {useOpening("page") ? <PageSkeleton /> : <Outlet />}
      </main>
    </>
  );
}
