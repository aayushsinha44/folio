import { redirect } from "react-router";
import { Benefits } from "../components/landing/benefits";
import { Hero } from "../components/landing/hero";
import { SiteHeader } from "../components/site-header";
import { getUser } from "../lib/auth.server";
import type { Route } from "./+types/landing";

export const meta: Route.MetaFunction = () => [
  { title: "Expenses: know where your money goes" },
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
      <SiteHeader />
      <main className="mx-auto max-w-4xl space-y-16 px-6 py-16">
        <Hero />
        <Benefits />
      </main>
    </>
  );
}
