import type { Person } from "@expense/shared";
import { Avatar, Card, Chip } from "@expense/ui";
import { PersonActions } from "./person-actions";

const access: Record<Person["access"], { label: string; meaning: string; tone: "brand" | "neutral" }> = {
  joined: { label: "Joined", meaning: "Can see and add expenses", tone: "brand" },
  invited: { label: "Invited", meaning: "Can join with their link", tone: "neutral" },
  tracked: { label: "Tracked only", meaning: "Cannot see this book", tone: "neutral" },
};

export function PeopleList({ people, origin }: { people: Person[]; origin: string }) {
  return (
    <Card flush>
      <ul className="divide-y divide-line">
        {people.map((person) => {
          const { label, meaning, tone } = access[person.access];

          return (
            <li key={person.id} className="flex flex-wrap items-center gap-3 px-5 py-4">
              <Avatar name={person.name} />
              <div className="min-w-0 flex-1 basis-52">
                <p className="flex items-center gap-2">
                  <span className="truncate font-medium">{person.name}</span>
                  <Chip tone={tone}>{label}</Chip>
                </p>
                <p className="text-xs text-muted">{meaning}</p>
              </div>
              {person.access !== "joined" && <PersonActions person={person} origin={origin} />}
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
