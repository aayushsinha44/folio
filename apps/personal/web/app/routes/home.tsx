import { buttonClass, Card, GithubMark, SiteHeader } from "@foundry/ui";
import { ArrowUpRight, Mail } from "lucide-react";
import { FoundryCard } from "../components/foundry-card";
import { ProjectList } from "../components/project-list";
import { EMAIL, GITHUB, LINKEDIN, projects } from "../profile";
import type { Route } from "./+types/home";

export const meta: Route.MetaFunction = () => [
  { title: "Aayush Sinha" },
  { name: "description", content: "Aayush Sinha builds software end to end: Foundry, its apps and other projects." },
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
            I like taking an idea all the way to something people can use: the interface, the API and the infrastructure
            it runs on. I studied computer science at Birla Institute of Technology, Mesra.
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
          <h2 className="text-2xl font-semibold tracking-tight">What I'm building now</h2>
          <FoundryCard />
        </section>
        <section className="space-y-5">
          <h2 className="text-2xl font-semibold tracking-tight">Other projects</h2>
          <Card flush>
            <ProjectList projects={projects} />
          </Card>
        </section>
      </main>
    </>
  );
}
