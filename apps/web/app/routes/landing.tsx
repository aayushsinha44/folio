import { buttonClass } from "@folio/ui";
import { Link, redirect } from "react-router";
import { Benefits } from "../components/landing/benefits";
import { Hero } from "../components/landing/hero";
import { SiteHeader } from "../components/site-header";
import { getUser } from "../lib/auth.server";
import { APP_NAME } from "../lib/app-name";
import type { Route } from "./+types/landing";

export const meta: Route.MetaFunction = () => [
  { title: `${APP_NAME}: know where your money goes` },
  {
    name: "description",
    content: "Track what you spend, see where your money goes, and make better decisions with it.",
  },
];

export async function loader({ request }: Route.LoaderArgs) {
  if (await getUser(request)) throw redirect("/home");
  return null;
}

export default function Landing() {
  return (
    <>
      <SiteHeader>
        <Link to="/sign-in" className={buttonClass({ variant: "secondary" })}>
          Sign in
        </Link>
      </SiteHeader>
      <main className="mx-auto max-w-5xl space-y-20 px-4 py-14 sm:px-6 sm:py-24">
        <Hero />
        <Benefits />
      </main>
    </>
  );
}
