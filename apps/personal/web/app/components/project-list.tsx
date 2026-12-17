import { ArrowUpRight } from "lucide-react";
import type { Project } from "../profile";

/** Projects as rows, each a link to it. */
export function ProjectList({ projects }: { projects: Project[] }) {
  return (
    <ul className="divide-y divide-line">
      {projects.map((project) => (
        <li key={project.name}>
          <a href={project.url} className="group flex items-start gap-4 px-5 py-4 hover:bg-subtle sm:px-6">
            <div className="min-w-0 flex-1">
              <h3 className="font-medium group-hover:text-brand-ink">{project.name}</h3>
              <p className="text-sm text-pretty text-muted">{project.about}</p>
            </div>
            {project.note && <span className="text-sm text-muted">{project.note}</span>}
            <ArrowUpRight className="mt-0.5 size-4 shrink-0 text-muted group-hover:text-brand-ink" />
          </a>
        </li>
      ))}
    </ul>
  );
}
