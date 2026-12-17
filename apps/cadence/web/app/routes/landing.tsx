import { buttonClass, GoogleButton, SiteHeader } from "@foundry/ui";
import { Link, redirect } from "react-router";
import { Features } from "../components/landing/features";
import { SampleQueue } from "../components/landing/sample-queue";
import { APP_NAME } from "../lib/app-name";
import { getUser } from "../lib/auth";
import type { Route } from "./+types/landing";

export const meta: Route.MetaFunction = () => [
  { title: `${APP_NAME}: schedule your Reels and Shorts` },
  {
    name: "description",
    content: "Upload a video once, pick a time, and Cadence posts it to YouTube and Instagram for you.",
  },
];

export async function clientLoader() {
  if (await getUser()) throw redirect("/home");
  return null;
}

export default function Landing() {
  return (
    <>
      <SiteHeader name={APP_NAME}>
        <Link to="/sign-in" className={buttonClass({ variant: "secondary" })}>
          Sign in
        </Link>
      </SiteHeader>
      <main className="mx-auto max-w-5xl space-y-20 px-4 py-14 sm:px-6 sm:py-24">
        <section className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <div className="space-y-6">
            <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
              Post your Reels and Shorts on time, everywhere
            </h1>
            <p className="max-w-lg text-lg text-pretty text-muted">
              Upload a video once with its title, caption and tags. Pick a time, and {APP_NAME} posts
              it to YouTube and Instagram for you.
            </p>
            <div className="max-w-xs">
              <GoogleButton />
            </div>
          </div>
          <div className="min-w-0 space-y-3">
            <SampleQueue />
            <p className="text-center text-xs text-muted">A made-up example</p>
          </div>
        </section>
        <Features />
      </main>
    </>
  );
}
