import { buttonClass, GithubMark, SiteHeader } from "@foundry/ui";
import { ArrowUpRight, Mail } from "lucide-react";
import { FoundryCard } from "../components/foundry-card";
import { WorkList } from "../components/work-list";
import { EMAIL, GITHUB, LINKEDIN } from "../profile";
import type { Route } from "./+types/home";

export const meta: Route.MetaFunction = () => [
  { title: "Aayush Sinha" },
  { name: "description", content: "Aayush Sinha is a software engineer at OnePay, and builds Foundry, a home for apps on Cloudflare." },
];

/** Who I am, what I build, and how to reach me. */
export default function Home() {
  return (
    <>
      <SiteHeader name="Aayush Sinha" />
      <main className="mx-auto max-w-5xl space-y-16 px-4 py-14 sm:px-6 sm:py-20">
        <section className="max-w-2xl space-y-5">
          <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
            Hi, I'm Aayush. I build software end to end.
          </h1>
          <p className="text-lg text-pretty text-muted">
            I'm a software engineer at OnePay, where I work on how engineers build, test and ship. In my own time I take
            ideas all the way to something people can use: the interface, the API and the infrastructure they run on.
          </p>
          <p className="flex items-center gap-2 text-sm text-muted">
            {/* Not an emoji, as Windows shows flags as letters. */}
            <img src="/india.svg" alt="" className="h-4 rounded-xs border border-line" />
            Based in India
          </p>
          <div className="flex flex-wrap gap-2">
            <a href={`mailto:${EMAIL}`} className={buttonClass()}>
              <Mail className="size-4" />
              Email me
            </a>
            <a href={GITHUB} className={buttonClass({ variant: "secondary" })}>
              <GithubMark />
              GitHub
            </a>
            <a href={LINKEDIN} className={buttonClass({ variant: "secondary" })}>
              LinkedIn
              <ArrowUpRight className="size-4" />
            </a>
          </div>
        </section>
        <section className="space-y-5">
          <h2 className="text-2xl font-semibold tracking-tight">Where I've worked</h2>
          <WorkList />
        </section>
        <section className="space-y-5">
          <h2 className="text-2xl font-semibold tracking-tight">What I'm building</h2>
          <FoundryCard />
        </section>
      </main>
    </>
  );
}
