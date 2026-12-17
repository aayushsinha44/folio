import { Card, Chip } from "@foundry/ui";
import { Building2 } from "lucide-react";
import { type Job, work } from "../work";

/** On white in both themes, as the logos are made for it. */
function Logo({ job }: { job: Job }) {
  return (
    <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-line bg-white p-1">
      {job.logo ? (
        <img src={job.logo} alt="" className="size-full object-contain" />
      ) : (
        <Building2 className="size-6 text-brand" />
      )}
    </div>
  );
}

/** Each place I have worked, as a row. */
export function WorkList() {
  return (
    <Card flush>
      <ul className="divide-y divide-line">
        {work.map((job) => (
          <li key={job.company} className="flex gap-4 px-5 py-5 sm:px-6">
            <Logo job={job} />
            <div className="min-w-0 flex-1">
              <div className="flex flex-col gap-x-4 sm:flex-row sm:items-center sm:justify-between">
                <h3 className="flex items-center gap-2 font-medium">
                  {job.company}
                  {job.current && <Chip tone="brand">Now</Chip>}
                </h3>
                <p className="text-sm text-muted">{job.dates}</p>
              </div>
              <p className="text-sm">{job.title}</p>
              <p className="mt-1.5 text-sm text-pretty text-muted">{job.about}</p>
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}
